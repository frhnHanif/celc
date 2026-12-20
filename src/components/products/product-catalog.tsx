"use client";

import { useState } from "react";
import Link from "next/link";
import { ShoppingBag, Package, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import type { ProductCategory } from "@prisma/client";
import { createProductCheckoutAction } from "@/actions/checkout";
import { PRODUCT_CATEGORY_LABELS } from "@/lib/constants";
import { cn, formatRupiah } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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

export interface PublicProduct {
  id: string;
  name: string;
  slug: string;
  category: ProductCategory;
  description: string;
  price: number;
  imageUrl: string | null;
  variants: string | null;
  stock: number;
}

export function ProductCatalog({
  products,
  user,
}: {
  products: PublicProduct[];
  user: { name: string; phone: string | null } | null;
}) {
  const [category, setCategory] = useState<"all" | ProductCategory>("all");
  const [selected, setSelected] = useState<PublicProduct | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [variant, setVariant] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const categories = Object.keys(PRODUCT_CATEGORY_LABELS) as ProductCategory[];
  const filtered =
    category === "all" ? products : products.filter((p) => p.category === category);

  function openCheckout(prod: PublicProduct) {
    setSelected(prod);
    setQuantity(1);
    const firstVariant = prod.variants
      ? prod.variants
          .split(",")
          .map((v) => v.trim())
          .filter(Boolean)[0] ?? ""
      : "";
    setVariant(firstVariant);
    setError(null);
  }

  async function handleOrderSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!selected) return;
    setError(null);
    setSubmitting(true);

    try {
      const fd = new FormData(e.currentTarget);
      fd.set("productId", selected.id);
      fd.set("quantity", String(quantity));
      if (variant) fd.set("variant", variant);

      const res = await createProductCheckoutAction(fd);
      if (res?.error) {
        setError(res.error);
        setSubmitting(false);
      }
    } catch (err) {
      const digest =
        typeof err === "object" && err !== null && "digest" in err
          ? String((err as { digest?: unknown }).digest ?? "")
          : "";
      if (digest.startsWith("NEXT_REDIRECT")) {
        throw err;
      }
      setError("Gagal membuat pesanan. Silakan coba lagi.");
      setSubmitting(false);
    }
  }

  const parsedVariants = selected?.variants
    ? selected.variants
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean)
    : [];

  return (
    <div className="space-y-8">
      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setCategory("all")}
          className={cn(
            "rounded-full border px-4 py-2 text-sm font-semibold transition-colors cursor-pointer",
            category === "all"
              ? "border-celc-primary bg-celc-primary text-white shadow-sm"
              : "border-celc-border bg-white text-zinc-700 hover:bg-zinc-50"
          )}
        >
          Semua Produk ({products.length})
        </button>
        {categories.map((cat) => {
          const count = products.filter((p) => p.category === cat).length;
          if (count === 0) return null;
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={cn(
                "rounded-full border px-4 py-2 text-sm font-semibold transition-colors cursor-pointer",
                active
                  ? "border-celc-primary bg-celc-primary text-white shadow-sm"
                  : "border-celc-border bg-white text-zinc-700 hover:bg-zinc-50"
              )}
            >
              {PRODUCT_CATEGORY_LABELS[cat]} ({count})
            </button>
          );
        })}
      </div>

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <Card className="p-14 text-center border-dashed">
          <p className="text-base font-bold text-celc-dark">Belum ada produk pada kategori ini.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((prod) => {
            const outOfStock = prod.stock <= 0;
            return (
              <Card
                key={prod.id}
                className="flex flex-col overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-md hover:border-zinc-300"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-100">
                  {prod.imageUrl ? (
                    <SmartImage
                      src={prod.imageUrl}
                      alt={prod.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <Package className="h-10 w-10 text-zinc-300" />
                    </div>
                  )}
                  <div className="absolute left-3 top-3">
                    <Badge variant="dark" className="text-[10px]">
                      {PRODUCT_CATEGORY_LABELS[prod.category] ?? prod.category}
                    </Badge>
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h2 className="text-base font-bold text-celc-dark leading-snug line-clamp-2">
                      {prod.name}
                    </h2>
                    <p className="mt-2 text-xs text-celc-muted leading-relaxed line-clamp-3">
                      {prod.description}
                    </p>
                    {prod.variants && (
                      <p className="mt-2.5 text-[11px] font-medium text-zinc-600">
                        Varian: <span className="text-celc-dark">{prod.variants}</span>
                      </p>
                    )}
                  </div>

                  <div className="mt-5 border-t border-celc-border pt-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-lg font-extrabold text-celc-primary">
                        {formatRupiah(prod.price)}
                      </p>
                      <p className="text-[11px] text-celc-muted">
                        {outOfStock ? "Stok habis" : `Stok tersedia: ${prod.stock}`}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      disabled={outOfStock}
                      onClick={() => openCheckout(prod)}
                    >
                      <ShoppingBag className="h-4 w-4" />
                      {outOfStock ? "Habis" : "Pesan"}
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Checkout Modal */}
      <Dialog open={Boolean(selected)} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{selected?.name}</DialogTitle>
            <DialogDescription>
              Checkout manual dengan kode unik & verifikasi Owner. Status pesanan bisa dipantau
              di menu Dashboard → Pesanan Produk.
            </DialogDescription>
          </DialogHeader>

          {!user ? (
            <div className="space-y-4 py-2 text-center">
              <p className="text-sm text-celc-muted">
                Silakan masuk terlebih dahulu agar kamu dapat memantau status pesanan produkmu di
                Dashboard hingga <strong>Done</strong>.
              </p>
              <div className="flex flex-col sm:flex-row gap-2 justify-center">
                <Button asChild>
                  <Link href="/login?callbackUrl=/products">Masuk untuk Memesan</Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link href="/register">Daftar Akun Baru</Link>
                </Button>
              </div>
            </div>
          ) : selected ? (
            <form key={selected.id} onSubmit={handleOrderSubmit} className="space-y-4">
              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-celc-primary-light px-3.5 py-2.5 text-sm text-celc-primary">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {parsedVariants.length > 0 && (
                  <div className="space-y-1.5">
                    <Label htmlFor="prod-variant">Varian / Ukuran</Label>
                    <select
                      id="prod-variant"
                      value={variant}
                      onChange={(e) => setVariant(e.target.value)}
                      className="flex h-10 w-full rounded-xl border border-celc-border bg-white px-3 text-sm text-celc-dark"
                    >
                      {parsedVariants.map((v) => (
                        <option key={v} value={v}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                <div className="space-y-1.5">
                  <Label htmlFor="prod-qty">Jumlah (maks. {selected.stock})</Label>
                  <Input
                    id="prod-qty"
                    type="number"
                    min={1}
                    max={selected.stock}
                    value={quantity}
                    onChange={(e) =>
                      setQuantity(Math.max(1, Math.min(selected.stock, Number(e.target.value) || 1)))
                    }
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="prod-rec-name">Nama Penerima</Label>
                  <Input
                    id="prod-rec-name"
                    name="recipientName"
                    defaultValue={user.name}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="prod-rec-phone">No. WhatsApp</Label>
                  <Input
                    id="prod-rec-phone"
                    name="recipientPhone"
                    type="tel"
                    defaultValue={user.phone ?? ""}
                    placeholder="0812xxxxxxxx"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="prod-address">Alamat Lengkap Pengiriman</Label>
                <Textarea
                  id="prod-address"
                  name="shippingAddress"
                  rows={3}
                  placeholder="Jl. ..., Kelurahan, Kecamatan, Kota, Kode Pos"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="prod-notes">Catatan Tambahan (opsional)</Label>
                <Input id="prod-notes" name="notes" placeholder="Misal: warna khusus / ambil di kampus" />
              </div>

              <div className="rounded-xl border border-celc-border bg-zinc-50 p-3.5 flex items-center justify-between text-sm">
                <span className="text-celc-muted">Subtotal ({quantity} item)</span>
                <span className="font-mono font-extrabold text-celc-dark">
                  {formatRupiah(selected.price * quantity)}
                </span>
              </div>

              <div className="flex items-start gap-2 text-[11px] text-celc-muted">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  Setelah klik Checkout, kamu akan diarahkan ke invoice untuk transfer manual (+3
                  digit kode unik) & upload bukti.
                </span>
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <Button type="button" variant="outline" onClick={() => setSelected(null)}>
                  Batal
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  Buat Pesanan & Bayar
                </Button>
              </div>
            </form>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
