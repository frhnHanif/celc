"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  XCircle,
  Clock,
  Eye,
  Loader2,
  AlertCircle,
  ExternalLink,
} from "lucide-react";
import type { ItemType, TrxStatus } from "@prisma/client";
import {
  approveTransactionAction,
  rejectTransactionAction,
} from "@/actions/admin-transactions";
import { formatDate, formatRupiah, cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { SmartImage } from "@/components/ui/smart-image";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export interface TransactionRow {
  id: string;
  orderCode: string;
  itemType: ItemType;
  itemLabel: string;
  amount: number;
  uniqueCode: number;
  proofUrl: string | null;
  status: TrxStatus;
  rejectionReason: string | null;
  createdAt: string;
  reviewedAt: string | null;
  user: { name: string; email: string };
  reviewedBy: { name: string } | null;
}

export function TransactionsManager({ transactions }: { transactions: TransactionRow[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState<"all" | TrxStatus>("all");
  const [feedback, setFeedback] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const [proofPreview, setProofPreview] = useState<TransactionRow | null>(null);
  const [rejectTarget, setRejectTarget] = useState<TransactionRow | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const filtered =
    filter === "all"
      ? transactions
      : transactions.filter((t) => t.status === filter);

  const counts = {
    all: transactions.length,
    pending: transactions.filter((t) => t.status === "pending").length,
    approved: transactions.filter((t) => t.status === "approved").length,
    rejected: transactions.filter((t) => t.status === "rejected").length,
  };

  async function handleApprove(tx: TransactionRow) {
    if (
      !confirm(
        `Setujui transaksi ${tx.orderCode} (${formatRupiah(tx.amount)}) untuk ${tx.user.name}?`
      )
    ) {
      return;
    }
    setProcessingId(tx.id);
    setFeedback(null);
    const res = await approveTransactionAction(tx.id);
    setProcessingId(null);
    if (res.error) {
      setFeedback({ type: "error", text: res.error });
      return;
    }
    setFeedback({ type: "success", text: res.success ?? "Transaksi disetujui." });
    router.refresh();
  }

  async function handleRejectSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!rejectTarget) return;
    setProcessingId(rejectTarget.id);
    setFeedback(null);
    const res = await rejectTransactionAction(rejectTarget.id, rejectReason);
    setProcessingId(null);
    if (res.error) {
      setFeedback({ type: "error", text: res.error });
      return;
    }
    setFeedback({ type: "success", text: res.success ?? "Transaksi ditolak." });
    setRejectTarget(null);
    setRejectReason("");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-celc-primary">
          Kontrol Owner
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-celc-dark">
          Verifikasi & Approval Transaksi
        </h1>
        <p className="mt-1 text-sm text-celc-muted">
          Menyetujui transaksi otomatis mengaktifkan role <strong>Paid</strong> (Membership) atau
          mendaftarkan kursi <strong>Kelas Offline</strong>.
        </p>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            feedback.type === "error"
              ? "border-red-200 bg-celc-primary-light text-celc-primary"
              : "border-emerald-200 bg-emerald-50 text-emerald-800"
          }`}
        >
          {feedback.type === "error" ? (
            <AlertCircle className="h-4 w-4 shrink-0" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { key: "all", label: `Semua (${counts.all})` },
            { key: "pending", label: `Pending (${counts.pending})` },
            { key: "approved", label: `Approved (${counts.approved})` },
            { key: "rejected", label: `Rejected (${counts.rejected})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={cn(
              "rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors cursor-pointer",
              filter === tab.key
                ? "border-celc-dark bg-celc-dark text-white"
                : "border-celc-border bg-white text-zinc-700 hover:bg-zinc-50"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-celc-border bg-zinc-50 text-xs uppercase tracking-wider text-celc-muted">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Order ID</th>
                <th className="px-5 py-3.5 font-semibold">Pembeli</th>
                <th className="px-5 py-3.5 font-semibold">Item</th>
                <th className="px-5 py-3.5 font-semibold">Nominal</th>
                <th className="px-5 py-3.5 font-semibold">Bukti</th>
                <th className="px-5 py-3.5 font-semibold">Status</th>
                <th className="px-5 py-3.5 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-celc-border">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-celc-muted">
                    Tidak ada transaksi pada filter ini.
                  </td>
                </tr>
              ) : (
                filtered.map((tx) => (
                  <tr key={tx.id} className="hover:bg-zinc-50/70">
                    <td className="px-5 py-4 whitespace-nowrap">
                      <p className="font-mono text-xs font-bold text-celc-dark">{tx.orderCode}</p>
                      <p className="text-[11px] text-celc-muted">{formatDate(tx.createdAt, true)}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-celc-dark">{tx.user.name}</p>
                      <p className="text-xs text-celc-muted">{tx.user.email}</p>
                    </td>
                    <td className="px-5 py-4">
                      <Badge
                        variant={
                          tx.itemType === "membership"
                            ? "paid"
                            : tx.itemType === "product"
                              ? "neutral"
                              : "offline"
                        }
                      >
                        {tx.itemType === "membership"
                          ? "Membership"
                          : tx.itemType === "product"
                            ? "Produk"
                            : "Kelas Offline"}
                      </Badge>
                      <p className="mt-1 text-xs text-zinc-700 line-clamp-1">{tx.itemLabel}</p>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <p className="font-mono font-bold text-celc-dark">{formatRupiah(tx.amount)}</p>
                      <p className="text-[11px] text-amber-700 font-mono">
                        Kode unik: {tx.uniqueCode}
                      </p>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      {tx.proofUrl ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setProofPreview(tx)}
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Lihat
                        </Button>
                      ) : (
                        <span className="text-xs text-celc-muted">Belum upload</span>
                      )}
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
                      {tx.reviewedBy && (
                        <p className="mt-1 text-[10px] text-celc-muted">
                          oleh {tx.reviewedBy.name}
                        </p>
                      )}
                      {tx.rejectionReason && (
                        <p className="mt-0.5 text-[11px] text-red-700 max-w-[180px] line-clamp-2">
                          {tx.rejectionReason}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right whitespace-nowrap">
                      {tx.status === "pending" ? (
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            size="sm"
                            className="bg-emerald-600 hover:bg-emerald-700 text-white"
                            disabled={processingId === tx.id}
                            onClick={() => handleApprove(tx)}
                          >
                            {processingId === tx.id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            )}
                            Approve
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="border-red-200 text-red-600 hover:bg-red-50"
                            disabled={processingId === tx.id}
                            onClick={() => {
                              setRejectTarget(tx);
                              setRejectReason("");
                            }}
                          >
                            Reject
                          </Button>
                        </div>
                      ) : (
                        <span className="text-xs text-celc-muted">Selesai</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Proof Preview Dialog */}
      <Dialog open={Boolean(proofPreview)} onOpenChange={(o) => !o && setProofPreview(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Bukti Transfer · {proofPreview?.orderCode}</DialogTitle>
            <DialogDescription>
              {proofPreview?.user.name} — {proofPreview ? formatRupiah(proofPreview.amount) : ""}
            </DialogDescription>
          </DialogHeader>
          {proofPreview?.proofUrl && (
            <div className="space-y-3">
              <div className="relative h-[55vh] w-full overflow-hidden rounded-xl border border-celc-border bg-zinc-50">
                <SmartImage
                  src={proofPreview.proofUrl}
                  alt="Bukti Transfer"
                  fill
                  sizes="(max-width: 640px) 100vw, 512px"
                  className="object-contain"
                />
              </div>
              <a
                href={proofPreview.proofUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-celc-primary hover:underline"
              >
                Buka gambar di tab baru <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Reject Reason Dialog */}
      <Dialog open={Boolean(rejectTarget)} onOpenChange={(o) => !o && setRejectTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tolak Transaksi {rejectTarget?.orderCode}</DialogTitle>
            <DialogDescription>
              Alasan penolakan akan ditampilkan di riwayat transaksi pembeli.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleRejectSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="reject-reason">Alasan Penolakan</Label>
              <Textarea
                id="reject-reason"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                rows={3}
                placeholder="Misal: Mutasi belum masuk / nominal tidak sesuai kode unik."
                required
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setRejectTarget(null)}>
                Batal
              </Button>
              <Button type="submit" variant="destructive" disabled={Boolean(processingId)}>
                {processingId && <Loader2 className="h-4 w-4 animate-spin" />}
                Konfirmasi Tolak
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
