"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Upload, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import type { GalleryMode } from "@prisma/client";
import { createGalleryItemAction, deleteGalleryItemAction } from "@/actions/admin-gallery";
import {
  formatBytes,
  UPLOAD_HINT_TEXT,
  uploadImageFile,
} from "@/lib/image-optimize-client";
import { formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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

interface GalleryRow {
  id: string;
  title: string;
  caption: string | null;
  imageUrl: string;
  mode: GalleryMode;
  takenAt: string | null;
  order: number;
  isVisible: boolean;
}

export function GalleryManager({ items }: { items: GalleryRow[] }) {
  const router = useRouter();
  const [feedback, setFeedback] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [dialogError, setDialogError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadMeta, setUploadMeta] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [isVisible, setIsVisible] = useState(true);

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const inputEl = e.target;
    const file = inputEl.files?.[0];
    if (!file) return;
    setUploading(true);
    setDialogError(null);
    setUploadMeta(null);
    try {
      const data = await uploadImageFile(file, "gallery");
      setImageUrl(data.url);
      if (data.sizeBytes && data.width && data.height) {
        setUploadMeta(`Terkompresi: ${formatBytes(data.sizeBytes)} · ${data.width}×${data.height}px WebP`);
      }
    } catch (error) {
      setDialogError(error instanceof Error ? error.message : "Gagal mengunggah foto.");
    } finally {
      setUploading(false);
      inputEl.value = "";
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setDialogError(null);
    const fd = new FormData(e.currentTarget);
    fd.set("imageUrl", imageUrl);
    fd.set("isVisible", String(isVisible));
    const res = await createGalleryItemAction(fd);
    setSaving(false);
    if (res.error) {
      setDialogError(res.error);
      return;
    }
    setFeedback({ type: "success", text: res.success ?? "Dokumentasi ditambahkan." });
    setOpen(false);
    setImageUrl("");
    router.refresh();
  }

  async function handleDelete(id: string, title: string) {
    if (!confirm(`Hapus foto "${title}"?`)) return;
    setFeedback(null);
    const res = await deleteGalleryItemAction(id);
    if (res.error) {
      setFeedback({ type: "error", text: res.error });
      return;
    }
    setFeedback({ type: "success", text: res.success ?? "Foto dihapus." });
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-celc-primary">
            About Us Gallery
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-celc-dark">
            Galeri Dokumentasi Mengajar
          </h1>
        </div>
        <Button
          onClick={() => {
            setImageUrl("");
            setUploadMeta(null);
            setDialogError(null);
            setIsVisible(true);
            setOpen(true);
          }}
        >
          <Plus className="h-4 w-4" /> Tambah Foto
        </Button>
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

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <Card key={item.id} className="overflow-hidden flex flex-col justify-between">
            <div>
              <div className="relative aspect-[16/10] bg-zinc-100">
                <SmartImage
                  src={item.imageUrl}
                  alt={item.title}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover"
                />
                <div className="absolute left-3 top-3">
                  <Badge variant={item.mode === "offline" ? "offline" : "dark"}>
                    {item.mode === "offline" ? "Offline" : "Online"}
                  </Badge>
                </div>
              </div>
              <div className="p-4 space-y-1">
                <h3 className="font-bold text-celc-dark">{item.title}</h3>
                {item.takenAt && <p className="text-[11px] text-celc-muted">{formatDate(item.takenAt)}</p>}
                {item.caption && <p className="text-xs text-celc-muted line-clamp-2">{item.caption}</p>}
              </div>
            </div>
            <div className="flex justify-end border-t border-celc-border p-2">
              <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id, item.title)}>
                <Trash2 className="h-4 w-4 text-red-600" />
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Tambah Foto Dokumentasi</DialogTitle>
            <DialogDescription>Tampil di halaman /about (Online / Offline).</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            {dialogError && (
              <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-celc-primary-light px-3.5 py-2.5 text-sm text-celc-primary">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{dialogError}</span>
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="g-title">Judul Dokumentasi</Label>
              <Input id="g-title" name="title" required />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="g-mode">Mode Kelas</Label>
                <select
                  id="g-mode"
                  name="mode"
                  defaultValue="offline"
                  className="flex h-10 w-full rounded-xl border border-celc-border bg-white px-3 text-sm text-celc-dark"
                >
                  <option value="offline">Offline</option>
                  <option value="online">Online</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="g-date">Tanggal (opsional)</Label>
                <Input id="g-date" name="takenAt" type="date" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="g-order">Urutan</Label>
                <Input id="g-order" name="order" type="number" min={0} defaultValue={1} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="g-img">Foto</Label>
              <div className="flex flex-wrap gap-2">
                <Input id="g-img" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="/api/uploads/..." className="flex-1 min-w-[180px]" required />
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
              <Label htmlFor="g-cap">Caption (opsional)</Label>
              <Textarea id="g-cap" name="caption" rows={2} />
            </div>
            <label className="flex items-center gap-2 text-sm font-semibold text-celc-dark cursor-pointer">
              <input type="checkbox" checked={isVisible} onChange={(e) => setIsVisible(e.target.checked)} className="h-4 w-4 accent-celc-primary" />
              Tampilkan di halaman /about
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Batal</Button>
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                Simpan Foto
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
