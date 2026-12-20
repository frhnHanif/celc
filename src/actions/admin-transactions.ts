"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireSuperadmin } from "@/lib/auth-helpers";
import type { AdminResult } from "@/actions/admin-videos";

export async function approveTransactionAction(transactionId: string): Promise<AdminResult> {
  const admin = await requireSuperadmin();

  try {
    await prisma.$transaction(async (tx) => {
      const trx = await tx.transaction.findUnique({
        where: { id: transactionId },
        include: {
          user: {
            select: { id: true, role: true, membershipExpiresAt: true },
          },
          productOrder: true,
        },
      });

      if (!trx) {
        throw new Error("Transaksi tidak ditemukan.");
      }

      if (trx.status !== "pending") {
        throw new Error("Hanya transaksi dengan status pending yang dapat disetujui.");
      }

      if (trx.itemType === "membership") {
        const baseDate =
          trx.user.membershipExpiresAt && trx.user.membershipExpiresAt > new Date()
            ? new Date(trx.user.membershipExpiresAt)
            : new Date();
        const monthsToAdd = trx.membershipPlan === "semester" ? 6 : 1;
        baseDate.setMonth(baseDate.getMonth() + monthsToAdd);

        // Preserve admin/superadmin role if already elevated
        const nextRole = trx.user.role === "free" ? "paid" : trx.user.role;

        await tx.user.update({
          where: { id: trx.userId },
          data: {
            role: nextRole,
            membershipExpiresAt: baseDate,
          },
        });
      } else if (trx.itemType === "offline_class") {
        if (!trx.itemId) {
          throw new Error("ID Kelas Offline pada transaksi tidak valid.");
        }

        const offlineClass = await tx.offlineClass.findUnique({
          where: { id: trx.itemId },
          include: {
            _count: { select: { registrations: true } },
          },
        });

        if (!offlineClass) {
          throw new Error("Kelas offline tidak ditemukan.");
        }

        const existingReg = await tx.classRegistration.findUnique({
          where: {
            userId_offlineClassId: {
              userId: trx.userId,
              offlineClassId: trx.itemId,
            },
          },
        });

        if (!existingReg) {
          if (offlineClass._count.registrations >= offlineClass.quota) {
            throw new Error(
              `Kuota kelas "${offlineClass.title}" sudah penuh (${offlineClass.quota}/${offlineClass.quota}).`
            );
          }

          await tx.classRegistration.create({
            data: {
              userId: trx.userId,
              offlineClassId: trx.itemId,
              transactionId: trx.id,
            },
          });
        }
      } else if (trx.itemType === "product") {
        const order = trx.productOrder;
        if (!order) {
          throw new Error("Detail pesanan produk tidak ditemukan.");
        }

        const product = await tx.product.findUnique({
          where: { id: order.productId },
        });
        if (!product) {
          throw new Error("Produk tidak ditemukan.");
        }
        if (product.stock < order.quantity) {
          throw new Error(
            `Stok "${product.name}" tidak mencukupi (tersedia ${product.stock}, dipesan ${order.quantity}).`
          );
        }

        await tx.product.update({
          where: { id: product.id },
          data: { stock: { decrement: order.quantity } },
        });

        await tx.productOrder.update({
          where: { id: order.id },
          data: { fulfillmentStatus: "processing" },
        });
      }

      await tx.transaction.update({
        where: { id: trx.id },
        data: {
          status: "approved",
          rejectionReason: null,
          reviewedById: admin.id,
          reviewedAt: new Date(),
        },
      });
    });

    revalidatePath("/admin/transactions");
    revalidatePath("/admin/overview");
    revalidatePath("/admin/classes");
    revalidatePath("/admin/products");
    revalidatePath("/admin/users");
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/classes");
    revalidatePath("/dashboard/orders");
    revalidatePath("/dashboard/transactions");
    revalidatePath("/classes");
    revalidatePath("/products");
    revalidatePath("/videos");

    return { success: "Transaksi berhasil disetujui! Status akses/pesanan telah diperbarui." };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Gagal menyetujui transaksi.",
    };
  }
}

export async function rejectTransactionAction(
  transactionId: string,
  reason: string
): Promise<AdminResult> {
  const admin = await requireSuperadmin();
  const cleanReason = reason.trim();

  if (cleanReason.length < 3) {
    return { error: "Masukkan alasan penolakan minimal 3 karakter." };
  }

  const trx = await prisma.transaction.findUnique({
    where: { id: transactionId },
    select: { id: true, status: true, orderCode: true, itemType: true },
  });

  if (!trx) {
    return { error: "Transaksi tidak ditemukan." };
  }

  if (trx.status !== "pending") {
    return { error: "Hanya transaksi pending yang dapat ditolak." };
  }

  await prisma.$transaction(async (tx) => {
    await tx.transaction.update({
      where: { id: trx.id },
      data: {
        status: "rejected",
        rejectionReason: cleanReason,
        reviewedById: admin.id,
        reviewedAt: new Date(),
      },
    });

    if (trx.itemType === "product") {
      await tx.productOrder.updateMany({
        where: { transactionId: trx.id },
        data: { fulfillmentStatus: "cancelled" },
      });
    }
  });

  revalidatePath("/admin/transactions");
  revalidatePath("/admin/overview");
  revalidatePath("/admin/products");
  revalidatePath("/dashboard/transactions");
  revalidatePath("/dashboard/orders");
  revalidatePath(`/checkout/${trx.orderCode}`);

  return { success: "Transaksi telah ditolak dengan alasan tercatat." };
}
