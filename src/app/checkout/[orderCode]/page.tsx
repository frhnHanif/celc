import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  QrCode,
  Clock,
  CheckCircle2,
  XCircle,
  ShieldCheck,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import { getSiteSettings } from "@/lib/settings";
import { buildWhatsappConfirmUrl, formatDate, formatRupiah } from "@/lib/utils";
import { PublicShell } from "@/components/layout/public-shell";
import {
  CopyButton,
  ExactAmountDisplay,
  ProofUploader,
  WhatsappConfirmButton,
} from "@/components/checkout/checkout-client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SmartImage } from "@/components/ui/smart-image";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = { title: "Instruksi Pembayaran" };
export const dynamic = "force-dynamic";

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ orderCode: string }>;
}) {
  const user = await requireAuth();
  const { orderCode } = await params;

  const [trx, settings] = await Promise.all([
    prisma.transaction.findUnique({
      where: { orderCode },
      include: {
        user: { select: { id: true, name: true, email: true } },
        productOrder: {
          include: {
            product: { select: { name: true, slug: true } },
          },
        },
      },
    }),
    getSiteSettings(),
  ]);

  if (!trx) notFound();

  if (trx.userId !== user.id && user.role !== "superadmin") {
    redirect("/dashboard/transactions");
  }

  let itemName =
    trx.membershipPlan === "semester"
      ? "CELC Paid Membership (Per-Semester · 6 Bulan)"
      : "CELC Paid Membership (Bulanan · 1 Bulan)";
  let classSlug: string | null = null;
  let successHref = "/dashboard";
  let successLabel = "Buka Dashboard & Grup WA";

  if (trx.itemType === "offline_class" && trx.itemId) {
    const cls = await prisma.offlineClass.findUnique({
      where: { id: trx.itemId },
      select: { title: true, slug: true },
    });
    if (cls) {
      itemName = `Kelas Offline: ${cls.title}`;
      classSlug = cls.slug;
    } else {
      itemName = "Kelas Offline CELC";
    }
    successHref = "/dashboard/classes";
    successLabel = "Buka Kelas Saya";
  } else if (trx.itemType === "product" && trx.productOrder) {
    const variantTxt = trx.productOrder.variant ? ` (${trx.productOrder.variant})` : "";
    itemName = `Produk: ${trx.productOrder.product.name}${variantTxt} × ${trx.productOrder.quantity}`;
    successHref = "/dashboard/orders";
    successLabel = "Pantau Pesanan Produk";
  }

  const basePrice = trx.amount - trx.uniqueCode;
  const waUrl = buildWhatsappConfirmUrl({
    adminWa: settings.adminWa,
    orderCode: trx.orderCode,
    email: trx.user.email,
    itemName,
    totalAmount: trx.amount,
  });

  return (
    <PublicShell>
      <div className="mx-auto max-w-4xl px-4 sm:px-6 py-6">
        <Link
          href={trx.itemType === "product" ? "/dashboard/orders" : "/dashboard/transactions"}
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-celc-muted hover:text-celc-primary transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          {trx.itemType === "product"
            ? "Kembali ke Pesanan Produk"
            : "Kembali ke Riwayat Transaksi"}
        </Link>

        {/* Status Banner */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-celc-border bg-white p-6 shadow-sm">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-celc-muted">
              Invoice Pembayaran Manual
            </p>
            <h1 className="mt-1 font-mono text-2xl font-extrabold text-celc-dark">
              {trx.orderCode}
            </h1>
            <p className="mt-1 text-xs text-celc-muted">
              Dibuat pada {formatDate(trx.createdAt, true)}
            </p>
          </div>
          <div>
            {trx.status === "pending" && (
              <Badge variant="warning" className="px-3.5 py-1.5 text-sm">
                <Clock className="h-4 w-4" />
                Menunggu Pembayaran & Verifikasi
              </Badge>
            )}
            {trx.status === "approved" && (
              <Badge variant="success" className="px-3.5 py-1.5 text-sm">
                <CheckCircle2 className="h-4 w-4" />
                Disetujui (Lunas)
              </Badge>
            )}
            {trx.status === "rejected" && (
              <Badge variant="danger" className="px-3.5 py-1.5 text-sm">
                <XCircle className="h-4 w-4" />
                Ditolak
              </Badge>
            )}
          </div>
        </div>

        {/* Approved / Rejected Contextual Alert */}
        {trx.status === "approved" && (
          <Card className="mb-6 border-emerald-200 bg-emerald-50 p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-emerald-900">Pembayaran Telah Diverifikasi!</p>
                  <p className="text-sm text-emerald-800">
                    {trx.itemType === "membership"
                      ? "Akunmu sekarang sudah aktif sebagai Member Paid. Video eksklusif dan tombol Gabung Grup WA telah terbuka di Dashboard."
                      : trx.itemType === "product"
                        ? "Pembayaran diterima! Pesananmu sedang diproses. Pantau progres hingga selesai (Done) di menu Pesanan Produk."
                        : "Kursimu telah diamankan. Silakan buka link grup WhatsApp kelas di halaman Kelas Saya."}
                  </p>
                </div>
              </div>
              <Button size="sm" asChild>
                <Link href={successHref}>{successLabel}</Link>
              </Button>
            </div>
          </Card>
        )}

        {trx.status === "rejected" && (
          <Card className="mb-6 border-red-200 bg-celc-primary-light p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <XCircle className="h-5 w-5 text-celc-primary shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-celc-primary">Transaksi Ditolak oleh Owner</p>
                  <p className="text-sm text-red-900 mt-0.5">
                    Alasan: {trx.rejectionReason || "Bukti pembayaran tidak valid."}
                  </p>
                </div>
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link
                  href={
                    classSlug
                      ? `/classes/${classSlug}`
                      : trx.itemType === "product"
                        ? "/products"
                        : "/dashboard"
                  }
                >
                  Buat Ulang Pesanan
                </Link>
              </Button>
            </div>
          </Card>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
          {/* Left: Payment Instructions */}
          <div className="lg:col-span-3 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Rincian Nominal Transfer</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2 text-sm border-b border-celc-border pb-4">
                  <div className="flex justify-between gap-4">
                    <span className="text-celc-muted">Item</span>
                    <span className="font-bold text-celc-dark text-right">{itemName}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-celc-muted">Harga Dasar</span>
                    <span className="font-medium">{formatRupiah(basePrice)}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-celc-muted">Kode Unik Verifikasi</span>
                    <span className="font-mono font-semibold text-amber-700">
                      + {trx.uniqueCode}
                    </span>
                  </div>
                </div>

                {trx.itemType === "product" && trx.productOrder && (
                  <div className="rounded-xl border border-celc-border bg-zinc-50 p-3.5 text-xs space-y-1">
                    <p className="font-bold text-celc-dark">Detail Pengiriman:</p>
                    <p className="text-zinc-700">
                      {trx.productOrder.recipientName} · {trx.productOrder.recipientPhone}
                    </p>
                    <p className="text-celc-muted">{trx.productOrder.shippingAddress}</p>
                    {trx.productOrder.notes && (
                      <p className="text-celc-muted italic">Catatan: {trx.productOrder.notes}</p>
                    )}
                  </div>
                )}

                <ExactAmountDisplay amount={trx.amount} uniqueCode={trx.uniqueCode} />
              </CardContent>
            </Card>

            {/* Bank Info & QRIS */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Metode Pembayaran</CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="rounded-2xl border border-celc-border bg-zinc-50 p-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-celc-primary mb-2">
                    <Building2 className="h-4 w-4" />
                    Transfer Bank ({settings.bankInfo.bankName})
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-mono text-xl font-extrabold text-celc-dark tracking-wide">
                        {settings.bankInfo.accountNumber}
                      </p>
                      <p className="text-xs text-celc-muted mt-0.5">
                        a.n. {settings.bankInfo.accountHolder}
                      </p>
                    </div>
                    <CopyButton
                      text={settings.bankInfo.accountNumber}
                      label="Salin Rekening"
                    />
                  </div>
                </div>

                <div className="rounded-2xl border border-celc-border bg-zinc-50 p-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-celc-primary mb-3">
                    <QrCode className="h-4 w-4" />
                    QRIS Statis CELC
                  </div>
                  {settings.qrisUrl ? (
                    <div className="flex flex-col items-center">
                      <div className="relative aspect-square w-full max-w-[260px] overflow-hidden rounded-xl border border-celc-border bg-white p-2 shadow-sm">
                        <SmartImage
                          src={settings.qrisUrl}
                          alt="QRIS Pembayaran CELC"
                          fill
                          sizes="260px"
                          forceUnoptimized
                          className="object-contain p-1"
                        />
                      </div>
                      <p className="mt-2 text-xs text-celc-muted text-center">
                        Scan menggunakan e-wallet atau mobile banking pilihanmu.
                      </p>
                    </div>
                  ) : (
                    <p className="text-sm text-celc-muted">
                      QRIS statis belum diunggah oleh Owner. Silakan gunakan metode Transfer Bank di
                      atas.
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right: Proof Upload & WhatsApp Confirmation */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Bukti & Konfirmasi</CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                <ProofUploader
                  orderCode={trx.orderCode}
                  initialProofUrl={trx.proofUrl}
                  status={trx.status}
                />

                {trx.status === "pending" && (
                  <div className="space-y-2.5 pt-2 border-t border-celc-border">
                    <p className="text-xs text-celc-muted leading-relaxed">
                      Sudah transfer? Klik tombol di bawah untuk mengirim pesan konfirmasi otomatis
                      ke WhatsApp Owner CELC:
                    </p>
                    <WhatsappConfirmButton url={waUrl} />
                  </div>
                )}

                <div className="flex items-start gap-2 rounded-xl bg-zinc-50 p-3 text-[11px] text-celc-muted">
                  <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    Owner akan memverifikasi mutasi sesuai 3 digit kode unik dan langsung
                    memproses pesananmu.
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </PublicShell>
  );
}
