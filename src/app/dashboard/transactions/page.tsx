import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock, XCircle, Receipt } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import { formatDate, formatRupiah } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = { title: "Riwayat Transaksi" };
export const dynamic = "force-dynamic";

export default async function DashboardTransactionsPage() {
  const user = await requireAuth();

  const [transactions, classes, products] = await Promise.all([
    prisma.transaction.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    }),
    prisma.offlineClass.findMany({ select: { id: true, title: true } }),
    prisma.product.findMany({ select: { id: true, name: true } }),
  ]);

  const classMap = new Map(classes.map((c) => [c.id, c.title]));
  const productMap = new Map(products.map((p) => [p.id, p.name]));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-celc-dark">
          Riwayat Transaksi
        </h1>
        <p className="mt-1 text-sm text-celc-muted">
          Pantau status verifikasi pembayaran membership, kelas offline, dan produk CELC.
        </p>
      </div>

      {transactions.length === 0 ? (
        <Card className="border-dashed p-12 text-center space-y-3">
          <Receipt className="mx-auto h-10 w-10 text-zinc-300" />
          <p className="text-base font-bold text-celc-dark">Belum ada transaksi.</p>
          <p className="text-sm text-celc-muted">
            Upgrade ke membership Paid, daftar kelas offline, atau pesan produk untuk melihat invoice
            di sini.
          </p>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-celc-border bg-zinc-50 text-xs uppercase tracking-wider text-celc-muted">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Order ID</th>
                  <th className="px-5 py-3.5 font-semibold">Item</th>
                  <th className="px-5 py-3.5 font-semibold">Total Transfer</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 font-semibold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-celc-border">
                {transactions.map((tx) => {
                  let label = "Paid Membership";
                  let badgeVariant: "paid" | "offline" | "neutral" = "paid";
                  let badgeLabel = "Membership";

                  if (tx.itemType === "membership") {
                    label =
                      tx.membershipPlan === "semester"
                        ? "Paid Membership (Per-Semester · 6 Bln)"
                        : "Paid Membership (Bulanan · 1 Bln)";
                  } else if (tx.itemType === "offline_class") {
                    label = (tx.itemId ? classMap.get(tx.itemId) : null) ?? "Kelas Offline";
                    badgeVariant = "offline";
                    badgeLabel = "Kelas Offline";
                  } else if (tx.itemType === "product") {
                    label = (tx.itemId ? productMap.get(tx.itemId) : null) ?? "Produk CELC";
                    badgeVariant = "neutral";
                    badgeLabel = "Produk";
                  }

                  return (
                    <tr key={tx.id} className="hover:bg-zinc-50/70">
                      <td className="px-5 py-4 whitespace-nowrap">
                        <p className="font-mono text-xs font-bold text-celc-dark">{tx.orderCode}</p>
                        <p className="text-[11px] text-celc-muted">
                          {formatDate(tx.createdAt, true)}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <Badge variant={badgeVariant}>{badgeLabel}</Badge>
                        <p className="mt-1 text-xs font-medium text-zinc-700">{label}</p>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap font-mono font-bold text-celc-dark">
                        {formatRupiah(tx.amount)}
                      </td>
                      <td className="px-5 py-4">
                        {tx.status === "pending" && (
                          <Badge variant="warning">
                            <Clock className="h-3 w-3" /> Pending
                          </Badge>
                        )}
                        {tx.status === "approved" && (
                          <Badge variant="success">
                            <CheckCircle2 className="h-3 w-3" /> Approved
                          </Badge>
                        )}
                        {tx.status === "rejected" && (
                          <Badge variant="danger">
                            <XCircle className="h-3 w-3" /> Rejected
                          </Badge>
                        )}
                        {tx.rejectionReason && (
                          <p className="mt-1 text-[11px] text-red-700 max-w-xs">
                            Alasan: {tx.rejectionReason}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <Button
                          variant={tx.status === "pending" ? "default" : "outline"}
                          size="sm"
                          asChild
                        >
                          <Link href={`/checkout/${tx.orderCode}`}>
                            {tx.status === "pending" ? "Bayar / Upload" : "Detail"}
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
