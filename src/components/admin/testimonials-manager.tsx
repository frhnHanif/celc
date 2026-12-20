"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2, Upload, Loader2, AlertCircle, CheckCircle2, Star } from "lucide-react";
import {
  createTestimonialAction,
  updateTestimonialAction,
  deleteTestimonialAction,
} from "@/actions/admin-testimonials";
import {
  formatBytes,
  UPLOAD_HINT_TEXT,
  uploadImageFile,
} from "@/lib/image-optimize-client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface TestimonialRow {
  id: string;
  studentName: string;
  university: string;
  programType: string;
  highlightResult: string | null;
  quote: string;
  rating: number;
  screenshotUrl: string | null;
  isFeatured: boolean;
  isPublished: boolean;
  order: number;
}

export function TestimonialsManager({ items }: { items: TestimonialRow[] }) {
  const router = useRouter();
  const [feedback, setFeedback] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [dialogError, setDialogError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadMeta, setUploadMeta] = useState<string | null>(null);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<TestimonialRow | null>(null);
  const [screenshotUrl, setScreenshotUrl] = useState("");
  const [isFeatured, setIsFeatured] = useState(true);
  const [isPublished, setIsPublished] = useState(true);

  function openCreate() {
    setEditing(null);
    setScreenshotUrl("");
    setUploadMeta(null);
    setIsFeatured(true);
    setIsPublished(true);
    setFeedback(null);
    setDialogError(null);
    setOpen(true);
  }

  function openEdit(t: TestimonialRow) {
    setEditing(t);
    setScreenshotUrl(t.screenshotUrl ?? "");
    setUploadMeta(null);
    setIsFeatured(t.isFeatured);
    setIsPublished(t.isPublished);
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
      const data = await uploadImageFile(file, "avatars");
      setScreenshotUrl(data.url);
      if (data.sizeBytes && data.width && data.height) {
        setUploadMeta(`Terkompresi: ${formatBytes(data.sizeBytes)} · ${data.width}×${data.height}px WebP`);
      }
    } catch (error) {
      setDialogError(error instanceof Error ? error.message : "Gagal mengunggah bukti.");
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
    fd.set("screenshotUrl", screenshotUrl);
    fd.set("isFeatured", String(isFeatured));
    fd.set("isPublished", String(isPublished));

    const res = editing
      ? await updateTestimonialAction(editing.id, fd)
      : await createTestimonialAction(fd);

    setSaving(false);
    if (res.error) {
      setDialogError(res.error);
      return;
    }
    setFeedback({ type: "success", text: res.success ?? "Testimoni disimpan." });
    setOpen(false);
    router.refresh();
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Hapus testimoni dari "${name}"?`)) return;
    setFeedback(null);
    const res = await deleteTestimonialAction(id);
    if (res.error) {
      setFeedback({ type: "error", text: res.error });
      return;
    }
    setFeedback({ type: "success", text: res.success ?? "Testimoni dihapus." });
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-celc-primary">
            Wall of Love
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-celc-dark">
            Kelola Testimoni Mahasiswa
          </h1>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" /> Tambah Testimoni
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

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {items.map((t) => (
          <Card key={t.id} className="p-5 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                <Badge variant="offline">{t.programType}</Badge>
                {t.isFeatured && <Badge variant="paid">Featured</Badge>}
                <Badge variant={t.isPublished ? "success" : "neutral"}>
                  {t.isPublished ? "Published" : "Draft"}
                </Badge>
              </div>
              <div className="flex shrink-0">
                <Button variant="ghost" size="icon" onClick={() => openEdit(t)}>
                  <Pencil className="h-4 w-4 text-zinc-600" />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => handleDelete(t.id, t.studentName)}>
                  <Trash2 className="h-4 w-4 text-red-600" />
                </Button>
              </div>
            </div>
            <div className="flex items-center gap-0.5 text-celc-accent">
              {Array.from({ length: Math.min(5, Math.max(1, t.rating)) }).map((_, i) => (
                <Star key={i} className="h-3.5 w-3.5 fill-celc-accent" />
              ))}
              {t.highlightResult && (
                <span className="ml-2 text-xs font-semibold text-emerald-700">
                  {t.highlightResult}
                </span>
              )}
            </div>
            <p className="text-sm text-zinc-700 line-clamp-3">“{t.quote}”</p>
            <p className="text-xs font-bold text-celc-dark">
              {t.studentName} <span className="font-normal text-celc-muted">· {t.university}</span>
            </p>
          </Card>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Testimoni" : "Tambah Testimoni Baru"}</DialogTitle>
            <DialogDescription>Tampil di /testimonials dan halaman beranda jika Featured.</DialogDescription>
          </DialogHeader>
          <form key={editing?.id ?? "new-testi"} onSubmit={handleSubmit} className="space-y-4">
            {dialogError && (
              <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-celc-primary-light px-3.5 py-2.5 text-sm text-celc-primary">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{dialogError}</span>
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="ts-name">Nama Mahasiswa</Label>
                <Input id="ts-name" name="studentName" defaultValue={editing?.studentName ?? ""} required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ts-univ">Jurusan / Kampus / Angkatan</Label>
                <Input id="ts-univ" name="university" defaultValue={editing?.university ?? ""} required />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="ts-prog">Program</Label>
                <select
                  id="ts-prog"
                  name="programType"
                  defaultValue={editing?.programType ?? "Video Member"}
                  className="flex h-10 w-full rounded-xl border border-celc-border bg-white px-3 text-sm text-celc-dark"
                >
                  <option value="Video Member">Video Member</option>
                  <option value="Kelas UTS/UAS">Kelas UTS/UAS</option>
                  <option value="Private Class">Private Class</option>
                  <option value="Group Class">Group Class</option>
                  <option value="Produk CELC">Produk CELC</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ts-rating">Rating (1–5)</Label>
                <Input id="ts-rating" name="rating" type="number" min={1} max={5} defaultValue={editing?.rating ?? 5} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ts-order">Urutan</Label>
                <Input id="ts-order" name="order" type="number" min={0} defaultValue={editing?.order ?? 1} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ts-hl">Highlight Capaian (opsional)</Label>
              <Input id="ts-hl" name="highlightResult" defaultValue={editing?.highlightResult ?? ""} placeholder="Nilai Termo II: A" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ts-quote">Isi Testimoni</Label>
              <Textarea id="ts-quote" name="quote" rows={3} defaultValue={editing?.quote ?? ""} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ts-ss">Screenshot Bukti (opsional)</Label>
              <div className="flex flex-wrap gap-2">
                <Input id="ts-ss" value={screenshotUrl} onChange={(e) => setScreenshotUrl(e.target.value)} placeholder="/api/uploads/..." className="flex-1 min-w-[180px]" />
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
            <div className="flex flex-wrap gap-5">
              <label className="flex items-center gap-2 text-sm font-semibold text-celc-dark cursor-pointer">
                <input type="checkbox" checked={isPublished} onChange={(e) => setIsPublished(e.target.checked)} className="h-4 w-4 accent-celc-primary" />
                Published
              </label>
              <label className="flex items-center gap-2 text-sm font-semibold text-celc-dark cursor-pointer">
                <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} className="h-4 w-4 accent-celc-primary" />
                Featured di Beranda
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Batal</Button>
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                Simpan Testimoni
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
