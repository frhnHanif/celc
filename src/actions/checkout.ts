"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { MembershipPlan } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import { getSiteSettings } from "@/lib/settings";
import { deleteUploadedImage } from "@/lib/storage";
import { generateOrderCode, generateUniqueCode } from "@/lib/utils";

async function createUniqueOrderCode(): Promise<string> {
  for (let i = 0; i < 8; i++) {
    const code = generateOrderCode();
    const exists = await prisma.transaction.findUnique({
      where: { orderCode: code },
      select: { id: true },
    });
    if (!exists) return code;
  }
  return `CELC-${Date.now()}`;
}

export async function createMembershipCheckoutAction(
  planInput?: MembershipPlan | FormData
) {
  const user = await requireAuth();

  if (user.role === "admin" || user.role === "superadmin") {
    redirect("/dashboard");
  }

  let plan: MembershipPlan = MembershipPlan.monthly;
  if (planInput instanceof FormData) {
    plan =
      String(planInput.get("plan")) === "semester"
        ? MembershipPlan.semester
        : MembershipPlan.monthly;
  } else if (planInput === "semester") {
    plan = MembershipPlan.semester;
  }

  // Reuse active pending membership transaction of the same plan
  const existingPending = await prisma.transaction.findFirst({
    where: {
      userId: user.id,
      itemType: "membership",
      membershipPlan: plan,
      status: "pending",
    },
    orderBy: { createdAt: "desc" },
    select: { orderCode: true },
  });

  if (existingPending) {
    redirect(`/checkout/${existingPending.orderCode}`);
  }

  const settings = await getSiteSettings();
  const basePrice =
    plan === "semester"
      ? settings.membershipSemesterPrice
      : settings.membershipMonthlyPrice;
  const uniqueCode = generateUniqueCode();
  const orderCode = await createUniqueOrderCode();
  const amount = basePrice + uniqueCode;

  const tx = await prisma.transaction.create({
    data: {
      orderCode,
      userId: user.id,
      itemType: "membership",
      membershipPlan: plan,
      itemId: null,
      buyerPhone: user.phone ?? null,
      amount,
      uniqueCode,
      status: "pending",
    },
    select: { orderCode: true },
  });

  revalidatePath("/dashboard/transactions");
  redirect(`/checkout/${tx.orderCode}`);
}

export async function createOfflineClassCheckoutAction(
  offlineClassId: string,
  buyerPhone?: string
): Promise<{ error?: string } | void> {
  const user = await requireAuth();

  const cleanPhone = buyerPhone?.trim().replace(/[^\d+]/g, "") || null;

  const offlineClass = await prisma.offlineClass.findUnique({
    where: { id: offlineClassId },
    include: {
      _count: {
        select: { registrations: true },
      },
    },
  });

  if (!offlineClass || !offlineClass.isActive) {
    return { error: "Kelas offline tidak ditemukan atau sudah tidak aktif." };
  }

  const alreadyRegistered = await prisma.classRegistration.findUnique({
    where: {
      userId_offlineClassId: {
        userId: user.id,
        offlineClassId: offlineClass.id,
      },
    },
  });

  if (alreadyRegistered) {
    redirect("/dashboard/classes");
  }

  if (offlineClass._count.registrations >= offlineClass.quota) {
    return { error: "Maaf, kuota kelas ini sudah penuh." };
  }

  if (cleanPhone && !user.phone) {
    await prisma.user.update({
      where: { id: user.id },
      data: { phone: cleanPhone },
    });
  }

  const existingPending = await prisma.transaction.findFirst({
    where: {
      userId: user.id,
      itemType: "offline_class",
      itemId: offlineClass.id,
      status: "pending",
    },
    orderBy: { createdAt: "desc" },
    select: { id: true, orderCode: true },
  });

  if (existingPending) {
    if (cleanPhone) {
      await prisma.transaction.update({
        where: { id: existingPending.id },
        data: { buyerPhone: cleanPhone },
      });
    }
    redirect(`/checkout/${existingPending.orderCode}`);
  }

  const uniqueCode = generateUniqueCode();
  const orderCode = await createUniqueOrderCode();
  const amount = offlineClass.price + uniqueCode;

  const tx = await prisma.transaction.create({
    data: {
      orderCode,
      userId: user.id,
      itemType: "offline_class",
      itemId: offlineClass.id,
      buyerPhone: cleanPhone ?? user.phone ?? null,
      amount,
      uniqueCode,
      status: "pending",
    },
    select: { orderCode: true },
  });

  revalidatePath("/dashboard/transactions");
  redirect(`/checkout/${tx.orderCode}`);
}

const productOrderSchema = z.object({
  productId: z.string().uuid("Produk tidak valid."),
  quantity: z.coerce.number().int().min(1, "Minimal pembelian 1 item.").max(50),
  variant: z.string().trim().max(100).optional(),
  recipientName: z.string().trim().min(2, "Nama penerima wajib diisi.").max(120),
  recipientPhone: z
    .string()
    .trim()
    .min(9, "Nomor WhatsApp penerima tidak valid.")
    .max(20),
  shippingAddress: z
    .string()
    .trim()
    .min(10, "Alamat pengiriman minimal 10 karakter.")
    .max(500),
  notes: z.string().trim().max(300).optional(),
});

export async function createProductCheckoutAction(
  formData: FormData
): Promise<{ error?: string } | void> {
  const user = await requireAuth();

  const parsed = productOrderSchema.safeParse({
    productId: formData.get("productId"),
    quantity: formData.get("quantity") || 1,
    variant: formData.get("variant") || undefined,
    recipientName: formData.get("recipientName"),
    recipientPhone: formData.get("recipientPhone"),
    shippingAddress: formData.get("shippingAddress"),
    notes: formData.get("notes") || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data pesanan tidak valid." };
  }

  const product = await prisma.product.findUnique({
    where: { id: parsed.data.productId },
  });

  if (!product || !product.isActive) {
    return { error: "Produk tidak ditemukan atau sedang tidak tersedia." };
  }

  if (product.stock < parsed.data.quantity) {
    return { error: `Stok tidak mencukupi. Sisa stok: ${product.stock}.` };
  }

  const uniqueCode = generateUniqueCode();
  const orderCode = await createUniqueOrderCode();
  const subtotal = product.price * parsed.data.quantity;
  const amount = subtotal + uniqueCode;

  const cleanPhone = parsed.data.recipientPhone.replace(/[^\d+]/g, "");

  if (cleanPhone && !user.phone) {
    await prisma.user.update({
      where: { id: user.id },
      data: { phone: cleanPhone },
    });
  }

  await prisma.$transaction(async (tx) => {
    const trx = await tx.transaction.create({
      data: {
        orderCode,
        userId: user.id,
        itemType: "product",
        itemId: product.id,
        buyerPhone: cleanPhone,
        amount,
        uniqueCode,
        status: "pending",
      },
      select: { id: true },
    });

    await tx.productOrder.create({
      data: {
        userId: user.id,
        productId: product.id,
        transactionId: trx.id,
        quantity: parsed.data.quantity,
        variant: parsed.data.variant || null,
        recipientName: parsed.data.recipientName,
        recipientPhone: cleanPhone,
        shippingAddress: parsed.data.shippingAddress,
        notes: parsed.data.notes || null,
        fulfillmentStatus: "waiting_payment",
      },
    });
  });

  revalidatePath("/dashboard/transactions");
  revalidatePath("/dashboard/orders");
  revalidatePath("/admin/transactions");
  revalidatePath("/admin/products");
  redirect(`/checkout/${orderCode}`);
}

export async function submitPaymentProofAction(
  orderCode: string,
  proofUrl: string
): Promise<{ error?: string; success?: string }> {
  const user = await requireAuth();

  const trimmedUrl = proofUrl.trim();
  if (!trimmedUrl) {
    return { error: "URL bukti transfer tidak valid." };
  }
  if (
    !trimmedUrl.startsWith("/api/media/") &&
    !trimmedUrl.startsWith("/api/uploads/") &&
    !trimmedUrl.startsWith("/uploads/") &&
    !trimmedUrl.startsWith("https://")
  ) {
    return { error: "URL bukti transfer harus berasal dari unggahan yang valid." };
  }

  const tx = await prisma.transaction.findUnique({
    where: { orderCode },
    select: { id: true, userId: true, status: true, proofUrl: true },
  });

  if (!tx) {
    return { error: "Transaksi tidak ditemukan." };
  }

  if (tx.userId !== user.id) {
    return { error: "Kamu tidak memiliki akses ke transaksi ini." };
  }

  if (tx.status !== "pending") {
    return { error: "Bukti bayar hanya dapat diperbarui untuk transaksi pending." };
  }

  await prisma.transaction.update({
    where: { id: tx.id },
    data: { proofUrl: trimmedUrl },
  });

  if (tx.proofUrl && tx.proofUrl !== trimmedUrl) {
    await deleteUploadedImage(tx.proofUrl);
  }

  revalidatePath(`/checkout/${orderCode}`);
  revalidatePath("/dashboard/transactions");
  revalidatePath("/dashboard/orders");
  revalidatePath("/admin/transactions");

  return { success: "Bukti transfer berhasil disimpan. Menunggu verifikasi Owner." };
}
