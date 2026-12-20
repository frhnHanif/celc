"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Pencil,
  Trash2,
  Upload,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Package,
  Truck,
  Save,
} from "lucide-react";
import type { ProductCategory, ProductOrderStatus, TrxStatus } from "@prisma/client";
import {
  createProductAction,
  updateProductAction,
  deleteProductAction,
  updateProductOrderStatusAction,
} from "@/actions/admin-products";
import { PRODUCT_CATEGORY_LABELS, PRODUCT_ORDER_STATUS_LABELS } from "@/lib/constants";
import {
  formatBytes,
  UPLOAD_HINT_TEXT,
  uploadImageFile,
} from "@/lib/image-optimize-client";
import { formatDate, formatRupiah } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { SmartImage } from "@/components/ui/smart-image";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface ProductRow {
  id: string;
  name: string;
  slug: string;
  category: ProductCategory;
  description: string;
  price: number;
  imageUrl: string | null;
  variants: string | null;
  stock: number;
  isActive: boolean;
  order: number;
  _count: { orders: number };
}

interface OrderRow {
  id: string;
  quantity: number;
  variant: string | null;
  recipientName: string;
  recipientPhone: string;
  shippingAddress: string;
  notes: string | null;
  fulfillmentStatus: ProductOrderStatus;
  trackingNumber: string | null;
  createdAt: string;
  product: { name: string };
  user: { name: string; email: string };
  transaction: { orderCode: string; amount: number; status: TrxStatus };
}

export function ProductsManager({
  products,
  orders,
  isSuperadmin,
}: {
  products: ProductRow[];
  orders: OrderRow[];
  isSuperadmin: boolean;
}) {
  const router = useRouter();
  const [feedback, setFeedback] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [dialogError, setDialogError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadMeta, setUploadMeta] = useState<string | null>(null);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<ProductRow | null>(null);
  const [imageUrl, setImageUrl] = useState("");
  const [isActive, setIsActive] = useState(true);

  const [orderDrafts, setOrderDrafts] = useState<
    Record<string, { status: ProductOrderStatus; resi: string }>
  >({});
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  function openCreate() {
    setEditing(null);
    setImageUrl("");
    setUploadMeta(null);
    setIsActive(true);
    setFeedback(null);
    setDialogError(null);
    setOpen(true);
  }

  function openEdit(p: ProductRow) {
    setEditing(p);
    setImageUrl(p.imageUrl ?? "");
    setUploadMeta(null);
    setIsActive(p.isActive);
    setFeedback(null);
    setDialogError(null);
    setOpen(true);
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const inputEl = e.target;
    const file = inputEl.files?.[0];
    if (!file) return;
    setUploading(true);
    setDialogError(null);
    setUploadMeta(null);
    try {
      const data = await uploadImageFile(file, "products");
      setImageUrl(data.url);
      if (data.sizeBytes && data.width && data.height) {
        setUploadMeta(`Terkompresi: ${formatBytes(data.sizeBytes)} · ${data.width}×${data.height}px WebP`);
      }
    } catch (error) {
      setDialogError(error instanceof Error ? error.message : "Gagal mengunggah foto produk.");
    } finally {
      setUploading(false);
      inputEl.value = "";
    }
  }

  async function handleSubmitProduct(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setDialogError(null);
    const fd = new FormData(e.currentTarget);
    fd.set("imageUrl", imageUrl);
    fd.set("isActive", String(isActive));

    const res = editing
      ? await updateProductAction(editing.id, fd)
      : await createProductAction(fd);

    setSaving(false);
    if (res.error) {
      setDialogError(res.error);
      return;
    }
    setFeedback({ type: "success", text: res.success ?? "Produk disimpan." });
    setOpen(false);
    router.refresh();
  }

  async function handleDeleteProduct(id: string, name: string) {
    if (!confirm(`Hapus produk "${name}"?`)) return;
    setFeedback(null);
    const res = await deleteProductAction(id);
    if (res.error) {
      setFeedback({ type: "error", text: res.error });
      return;
    }
    setFeedback({ type: "success", text: res.success ?? "Produk dihapus." });
    router.refresh();
  }

  function getOrderDraft(o: OrderRow) {
    return (
      orderDrafts[o.id] ?? {
        status: o.fulfillmentStatus,
        resi: o.trackingNumber ?? "",
      }
    );
  }

  async function handleSaveOrder(o: OrderRow) {
    const draft = getOrderDraft(o);
    setUpdatingOrderId(o.id);
    setFeedback(null);
    const res = await updateProductOrderStatusAction(o.id, draft.status, draft.resi);
    setUpdatingOrderId(null);
    if (res.error) {
      setFeedback({ type: "error", text: res.error });
      return;
    }
    setFeedback({ type: "success", text: res.success ?? "Status pesanan diperbarui." });
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-celc-primary">
          Our Product · Store & Fulfillment
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-celc-dark">
          Katalog Produk & Monitoring Pesanan
        </h1>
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

      <Tabs defaultValue="catalog">
        <TabsList>
          <TabsTrigger value="catalog">Katalog Produk ({products.length})</TabsTrigger>
          {isSuperadmin && (
            <TabsTrigger value="orders">
              <Truck className="h-3.5 w-3.5 mr-1" />
              Monitoring Pesanan ({orders.length})
            </TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="catalog" className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" /> Tambah Produk
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {products.map((p) => (
              <Card key={p.id} className="overflow-hidden flex flex-col justify-between">
                <div>
                  <div className="relative aspect-[16/10] bg-zinc-100">
                    {p.imageUrl ? (
                      <SmartImage
                        src={p.imageUrl}
                        alt={p.name}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <Package className="h-8 w-8 text-zinc-300" />
                      </div>
                    )}
                    <div className="absolute left-3 top-3 flex gap-1.5">
                      <Badge variant={p.isActive ? "free" : "neutral"}>
                        {p.isActive ? "Aktif" : "Arsip"}
                      </Badge>
                    </div>
                  </div>
                  <div className="p-4 space-y-1.5">
                    <p className="text-[11px] font-semibold text-celc-primary">
                      {PRODUCT_CATEGORY_LABELS[p.category]}
                    </p>
                    <h3 className="font-bold text-celc-dark line-clamp-2">{p.name}</h3>
                    <p className="font-extrabold text-celc-dark">{formatRupiah(p.price)}</p>
                    <p className="text-xs text-celc-muted">
                      Stok: {p.stock} · {p._count.orders} pesanan
                    </p>
                  </div>
                </div>
                <div className="flex justify-end gap-1 border-t border-celc-border p-3">
                  <Button variant="ghost" size="icon" onClick={() => openEdit(p)}>
                    <Pencil className="h-4 w-4 text-zinc-600" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDeleteProduct(p.id, p.name)}>
                    <Trash2 className="h-4 w-4 text-red-600" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        {isSuperadmin && (
          <TabsContent value="orders" className="space-y-4">
            {orders.length === 0 ? (
              <Card className="p-10 text-center border-dashed text-sm text-celc-muted">
                Belum ada pesanan produk masuk.
              </Card>
            ) : (
              <div className="space-y-4">
                {orders.map((o) => {
                  const draft = getOrderDraft(o);
                  return (
                    <Card key={o.id} className="p-5 space-y-4">
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-bold text-celc-primary">
                              {o.transaction.orderCode}
                            </span>
                            <Badge
                              variant={
                                o.transaction.status === "approved"
                                  ? "success"
                                  : o.transaction.status === "rejected"
                                    ? "danger"
                                    : "warning"
                              }
                            >
                              Bayar: {o.transaction.status}
                            </Badge>
                            <Badge
                              variant={
                                o.fulfillmentStatus === "done"
                                  ? "success"
                                  : o.fulfillmentStatus === "cancelled"
                                    ? "danger"
                                    : "offline"
                              }
                            >
                              {PRODUCT_ORDER_STATUS_LABELS[o.fulfillmentStatus]}
                            </Badge>
                          </div>
                          <h3 className="font-bold text-celc-dark">
                            {o.product.name} × {o.quantity}
                            {o.variant ? ` (${o.variant})` : ""}
                          </h3>
                          <p className="text-xs text-celc-muted">
                            {formatRupiah(o.transaction.amount)} · {formatDate(o.createdAt, true)}
                          </p>
                          <p className="text-xs text-zinc-700">
                            Penerima: <strong>{o.recipientName}</strong> ({o.recipientPhone}) —{" "}
                            {o.shippingAddress}
                          </p>
                          {o.notes && (
                            <p className="text-xs italic text-celc-muted">Catatan: {o.notes}</p>
                          )}
                        </div>

                        <div className="flex flex-col sm:flex-row md:flex-col gap-2 min-w-[230px]">
                          <select
                            value={draft.status}
                            onChange={(e) =>
                              setOrderDrafts((prev) => ({
                                ...prev,
                                [o.id]: {
                                  ...draft,
                                  status: e.target.value as ProductOrderStatus,
                                },
                              }))
                            }
                            className="h-9 rounded-lg border border-celc-border bg-white px-2.5 text-xs font-semibold text-celc-dark"
                          >
                            {Object.entries(PRODUCT_ORDER_STATUS_LABELS).map(([k, v]) => (
                              <option key={k} value={k}>
                                {v}
                              </option>
                            ))}
                          </select>
                          <Input
                            placeholder="No. resi pengiriman (opsional)"
                            value={draft.resi}
                            onChange={(e) =>
                              setOrderDrafts((prev) => ({
                                ...prev,
                                [o.id]: { ...draft, resi: e.target.value },
                              }))
                            }
                            className="h-9 text-xs"
                          />
                          <Button
                            size="sm"
                            disabled={updatingOrderId === o.id}
                            onClick={() => handleSaveOrder(o)}
                          >
                            {updatingOrderId === o.id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Save className="h-3.5 w-3.5" />
                            )}
                            Simpan Status
                          </Button>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>
        )}
      </Tabs>

      {/* Create / Edit Product Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Produk" : "Tambah Produk Baru"}</DialogTitle>
            <DialogDescription>
              Kelola katalog buku Teknik Kimia hardfile dan merchandise resmi CELC.
            </DialogDescription>
          </DialogHeader>
          <form key={editing?.id ?? "new-prod"} onSubmit={handleSubmitProduct} className="space-y-4">
            {dialogError && (
              <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-celc-primary-light px-3.5 py-2.5 text-sm text-celc-primary">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{dialogError}</span>
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="p-name">Nama Produk</Label>
              <Input id="p-name" name="name" defaultValue={editing?.name ?? ""} required />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="p-cat">Kategori</Label>
                <select
                  id="p-cat"
                  name="category"
                  defaultValue={editing?.category ?? "book"}
                  className="flex h-10 w-full rounded-xl border border-celc-border bg-white px-3 text-sm text-celc-dark"
                >
                  {Object.entries(PRODUCT_CATEGORY_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="p-slug">Slug (opsional)</Label>
                <Input id="p-slug" name="slug" defaultValue={editing?.slug ?? ""} />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="p-price">Harga (Rp)</Label>
                <Input id="p-price" name="price" type="number" min={1000} defaultValue={editing?.price ?? 95000} required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="p-stock">Stok</Label>
                <Input id="p-stock" name="stock" type="number" min={0} defaultValue={editing?.stock ?? 20} required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="p-order">Urutan</Label>
                <Input id="p-order" name="order" type="number" min={0} defaultValue={editing?.order ?? 1} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="p-variants">Varian / Ukuran (pisahkan koma)</Label>
              <Input id="p-variants" name="variants" defaultValue={editing?.variants ?? ""} placeholder="S, M, L, XL" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="p-img">Foto Produk</Label>
              <div className="flex flex-wrap gap-2">
                <Input id="p-img" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="/api/uploads/... atau /images/..." className="flex-1 min-w-[200px]" />
                <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-celc-border bg-zinc-50 px-3.5 text-sm font-semibold text-celc-dark hover:bg-zinc-100">
                  {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                  Upload
                  <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleUpload} className="hidden" />
                </label>
              </div>
              <p className="text-[11px] text-celc-muted">{UPLOAD_HINT_TEXT}</p>
              {uploadMeta && (
                <p className="text-[11px] font-semibold text-emerald-700">{uploadMeta}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="p-desc">Deskripsi Produk</Label>
              <Textarea id="p-desc" name="description" rows={3} defaultValue={editing?.description ?? ""} required />
            </div>
            <label className="flex items-center gap-2 text-sm font-semibold text-celc-dark cursor-pointer">
              <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="h-4 w-4 accent-celc-primary" />
              Produk Aktif (tampil di halaman /products)
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Batal</Button>
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                Simpan Produk
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
