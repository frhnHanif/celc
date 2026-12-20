import type { Metadata } from "next";
import Link from "next/link";
import {
  Package,
  Clock,
  CheckCircle2,
  Truck,
  XCircle,
  ArrowRight,
  MapPin,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import { PRODUCT_ORDER_STATUS_LABELS } from "@/lib/constants";
import { formatDate, formatRupiah } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SmartImage } from "@/components/ui/smart-image";

export const metadata: Metadata = { title: "Pesanan Produk" };
export const dynamic = "force-dynamic";

const STEPS = [
  { key: "waiting_payment", label: "Bayar" },
  { key: "processing", label: "Diproses" },
  { key: "shipped", label: "Dikirim" },
  { key: "done", label: "Done" },
] as const;

function stepIndex(status: string): number {
  const idx = STEPS.findIndex((s) => s.key === status);
  return idx === -1 ? -1 : idx;
}

export default async function DashboardOrdersPage() {
  const user = await requireAuth();

  const orders = await prisma.productOrder.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      product: { select: { name: true, slug: true, imageUrl: true } },
      transaction: { select: { orderCode: true, amount: true, status: true, rejectionReason: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-celc-dark">
            Monitoring Pesanan Produk
          </h1>
          <p className="mt-1 text-sm text-celc-muted">
            Pantau status buku hardfile dan merchandise CELC kamu hingga selesai (Done).
          </p>
        </div>
        <Button variant="outline" size="sm" asChild>
          <Link href="/products">Belanja Produk Lagi</Link>
        </Button>
      </div>

      {orders.length === 0 ? (
        <Card className="border-dashed p-12 text-center space-y-4">
          <Package className="mx-auto h-10 w-10 text-zinc-300" />
          <div>
            <p className="text-base font-bold text-celc-dark">Belum ada pesanan produk.</p>
            <p className="mt-1 text-sm text-celc-muted">
              Lihat buku hardfile Teknik Kimia dan merchandise resmi CELC di halaman Produk.
            </p>
          </div>
          <Button asChild>
            <Link href="/products">Lihat Katalog Produk</Link>
          </Button>
        </Card>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => {
            const currentIdx = stepIndex(order.fulfillmentStatus);
            const isCancelled = order.fulfillmentStatus === "cancelled";

            return (
              <Card key={order.id} className="p-5 sm:p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    {order.product.imageUrl ? (
                      <div className="relative h-20 w-24 overflow-hidden rounded-xl border border-celc-border shrink-0 bg-zinc-100">
                        <SmartImage
                          src={order.product.imageUrl}
                          alt={order.product.name}
                          fill
                          sizes="96px"
                          className="object-cover"
                        />
                      </div>
                    ) : (
                      <div className="flex h-20 w-24 items-center justify-center rounded-xl border border-celc-border bg-zinc-100 shrink-0">
                        <Package className="h-7 w-7 text-zinc-400" />
                      </div>
                    )}
                    <div>
                      <p className="font-mono text-xs font-bold text-celc-primary">
                        {order.transaction.orderCode}
                      </p>
                      <h2 className="text-base sm:text-lg font-bold text-celc-dark leading-snug">
                        {order.product.name}
                      </h2>
                      <p className="mt-1 text-xs text-celc-muted">
                        Jumlah: <strong>{order.quantity}</strong>
                        {order.variant ? ` · Varian: ${order.variant}` : ""} ·{" "}
                        {formatDate(order.createdAt, true)}
                      </p>
                      <p className="mt-1 font-mono text-sm font-extrabold text-celc-dark">
                        Total: {formatRupiah(order.transaction.amount)}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0">
                    {order.fulfillmentStatus === "waiting_payment" && (
                      <Badge variant="warning">
                        <Clock className="h-3 w-3" /> {PRODUCT_ORDER_STATUS_LABELS.waiting_payment}
                      </Badge>
                    )}
                    {order.fulfillmentStatus === "processing" && (
                      <Badge variant="offline">
                        <Package className="h-3 w-3" /> {PRODUCT_ORDER_STATUS_LABELS.processing}
                      </Badge>
                    )}
                    {order.fulfillmentStatus === "shipped" && (
                      <Badge variant="paid">
                        <Truck className="h-3 w-3" /> {PRODUCT_ORDER_STATUS_LABELS.shipped}
                      </Badge>
                    )}
                    {order.fulfillmentStatus === "done" && (
                      <Badge variant="success">
                        <CheckCircle2 className="h-3 w-3" /> {PRODUCT_ORDER_STATUS_LABELS.done}
                      </Badge>
                    )}
                    {isCancelled && (
                      <Badge variant="danger">
                        <XCircle className="h-3 w-3" /> {PRODUCT_ORDER_STATUS_LABELS.cancelled}
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Visual 4-Step Progress Tracker */}
                {!isCancelled ? (
                  <div className="grid grid-cols-4 gap-2 pt-2">
                    {STEPS.map((step, idx) => {
                      const reached = idx <= currentIdx;
                      return (
                        <div key={step.key} className="space-y-1.5">
                          <div
                            className={`h-2 rounded-full transition-colors ${
                              reached ? "bg-celc-primary" : "bg-zinc-200"
                            }`}
                          />
                          <p
                            className={`text-[11px] font-semibold text-center ${
                              reached ? "text-celc-primary" : "text-zinc-400"
                            }`}
                          >
                            {step.label}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="rounded-xl border border-red-200 bg-celc-primary-light px-4 py-3 text-xs text-celc-primary">
                    Pesanan dibatalkan.
                    {order.transaction.rejectionReason
                      ? ` Alasan: ${order.transaction.rejectionReason}`
                      : ""}
                  </div>
                )}

                {/* Shipping & Action Footer */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-celc-border pt-4 text-xs">
                  <div className="space-y-1 text-celc-muted">
                    <p className="flex items-start gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-celc-primary shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-celc-dark">{order.recipientName}</strong> (
                        {order.recipientPhone}) — {order.shippingAddress}
                      </span>
                    </p>
                    {order.trackingNumber && (
                      <p className="font-mono font-semibold text-emerald-700">
                        No. Resi: {order.trackingNumber}
                      </p>
                    )}
                  </div>

                  <Button
                    variant={order.transaction.status === "pending" ? "default" : "outline"}
                    size="sm"
                    asChild
                    className="shrink-0"
                  >
                    <Link href={`/checkout/${order.transaction.orderCode}`}>
                      {order.transaction.status === "pending"
                        ? "Bayar / Upload Bukti"
                        : "Lihat Invoice"}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
