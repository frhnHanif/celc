import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requireSuperadmin } from "@/lib/auth-helpers";
import { TransactionsManager, type TransactionRow } from "@/components/admin/transactions-manager";

export const metadata: Metadata = { title: "Verifikasi Transaksi" };
export const dynamic = "force-dynamic";

export default async function AdminTransactionsPage() {
  await requireSuperadmin();

  const [transactions, classes, products] = await Promise.all([
    prisma.transaction.findMany({
      orderBy: [{ createdAt: "desc" }],
      include: {
        user: { select: { name: true, email: true } },
        reviewedBy: { select: { name: true } },
      },
    }),
    prisma.offlineClass.findMany({ select: { id: true, title: true } }),
    prisma.product.findMany({ select: { id: true, name: true } }),
  ]);

  const classMap = new Map(classes.map((c) => [c.id, c.title]));
  const productMap = new Map(products.map((p) => [p.id, p.name]));

  const rows: TransactionRow[] = transactions.map((tx) => {
    let itemLabel = "Paid Membership";
    if (tx.itemType === "membership") {
      itemLabel =
        tx.membershipPlan === "semester"
          ? "Paid Membership (Per-Semester · 6 Bln)"
          : "Paid Membership (Bulanan · 1 Bln)";
    } else if (tx.itemType === "offline_class") {
      itemLabel = (tx.itemId ? classMap.get(tx.itemId) : null) ?? "Kelas Offline";
    } else if (tx.itemType === "product") {
      itemLabel = (tx.itemId ? productMap.get(tx.itemId) : null) ?? "Produk CELC";
    }

    return {
      id: tx.id,
      orderCode: tx.orderCode,
      itemType: tx.itemType,
      itemLabel,
      amount: tx.amount,
      uniqueCode: tx.uniqueCode,
      proofUrl: tx.proofUrl,
      status: tx.status,
      rejectionReason: tx.rejectionReason,
      createdAt: tx.createdAt.toISOString(),
      reviewedAt: tx.reviewedAt ? tx.reviewedAt.toISOString() : null,
      user: tx.user,
      reviewedBy: tx.reviewedBy,
    };
  });

  return <TransactionsManager transactions={rows} />;
}
