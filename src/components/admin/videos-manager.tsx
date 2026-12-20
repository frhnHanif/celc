"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Pencil,
  Trash2,
  Lock,
  Play,
  FolderPlus,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import {
  createCategoryAction,
  deleteCategoryAction,
  createVideoAction,
  updateVideoAction,
  deleteVideoAction,
} from "@/actions/admin-videos";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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

interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  _count: { videos: number };
}

interface VideoRow {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  youtubeId: string;
  categoryId: string;
  isPaid: boolean;
  order: number;
  category: { id: string; name: string; slug: string };
}

export function VideosManager({
  categories,
  videos,
}: {
  categories: CategoryRow[];
  videos: VideoRow[];
}) {
  const router = useRouter();
  const [feedback, setFeedback] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [dialogError, setDialogError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Category dialog
  const [catOpen, setCatOpen] = useState(false);

  // Video dialog (create / edit)
  const [videoOpen, setVideoOpen] = useState(false);
  const [editingVideo, setEditingVideo] = useState<VideoRow | null>(null);
  const [isPaidFlag, setIsPaidFlag] = useState(false);

  function openCreateVideo() {
    setEditingVideo(null);
    setIsPaidFlag(false);
    setFeedback(null);
    setDialogError(null);
    setVideoOpen(true);
  }

  function openEditVideo(video: VideoRow) {
    setEditingVideo(video);
    setIsPaidFlag(video.isPaid);
    setFeedback(null);
    setDialogError(null);
    setVideoOpen(true);
  }

  async function handleCreateCategory(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setDialogError(null);
    const formData = new FormData(e.currentTarget);
    const res = await createCategoryAction(formData);
    setSaving(false);
    if (res.error) {
      setDialogError(res.error);
      return;
    }
    setFeedback({ type: "success", text: res.success ?? "Kategori dibuat." });
    setCatOpen(false);
    router.refresh();
  }

  async function handleDeleteCategory(id: string, name: string) {
    if (!confirm(`Hapus kategori "${name}"?`)) return;
    setFeedback(null);
    const res = await deleteCategoryAction(id);
    if (res.error) {
      setFeedback({ type: "error", text: res.error });
      return;
    }
    setFeedback({ type: "success", text: res.success ?? "Kategori dihapus." });
    router.refresh();
  }

  async function handleSaveVideo(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setDialogError(null);
    const formData = new FormData(e.currentTarget);
    formData.set("isPaid", String(isPaidFlag));

    const res = editingVideo
      ? await updateVideoAction(editingVideo.id, formData)
      : await createVideoAction(formData);

    setSaving(false);
    if (res.error) {
      setDialogError(res.error);
      return;
    }
    setFeedback({ type: "success", text: res.success ?? "Video disimpan." });
    setVideoOpen(false);
    router.refresh();
  }

  async function handleDeleteVideo(id: string, title: string) {
    if (!confirm(`Hapus video "${title}"?`)) return;
    setFeedback(null);
    const res = await deleteVideoAction(id);
    if (res.error) {
      setFeedback({ type: "error", text: res.error });
      return;
    }
    setFeedback({ type: "success", text: res.success ?? "Video dihapus." });
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-celc-primary">
            Manajemen Konten
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-celc-dark">
            Video Tutorial & Kategori
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() => {
              setDialogError(null);
              setCatOpen(true);
            }}
          >
            <FolderPlus className="h-4 w-4" />
            Tambah Kategori
          </Button>
          <Button onClick={openCreateVideo} disabled={categories.length === 0}>
            <Plus className="h-4 w-4" />
            Tambah Video
          </Button>
        </div>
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

      {/* Categories Strip */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Kategori Mata Kuliah ({categories.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {categories.length === 0 ? (
            <p className="text-sm text-celc-muted">Tambahkan kategori terlebih dahulu.</p>
          ) : (
            <div className="flex flex-wrap gap-2.5">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="inline-flex items-center gap-2 rounded-xl border border-celc-border bg-zinc-50 px-3.5 py-2 text-sm"
                >
                  <span className="font-semibold text-celc-dark">{cat.name}</span>
                  <Badge variant="neutral">{cat._count.videos}</Badge>
                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(cat.id, cat.name)}
                    className="ml-1 rounded-md p-1 text-zinc-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                    title="Hapus kategori"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Videos Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-celc-border bg-zinc-50 text-xs uppercase tracking-wider text-celc-muted">
              <tr>
                <th className="px-5 py-3.5 font-semibold">#</th>
                <th className="px-5 py-3.5 font-semibold">Judul Video</th>
                <th className="px-5 py-3.5 font-semibold">Kategori</th>
                <th className="px-5 py-3.5 font-semibold">Akses</th>
                <th className="px-5 py-3.5 font-semibold">YouTube ID</th>
                <th className="px-5 py-3.5 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-celc-border">
              {videos.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-celc-muted">
                    Belum ada video tutorial.
                  </td>
                </tr>
              ) : (
                videos.map((video) => (
                  <tr key={video.id} className="hover:bg-zinc-50/70">
                    <td className="px-5 py-4 font-mono text-xs text-celc-muted">
                      {video.order}
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-bold text-celc-dark">{video.title}</p>
                      <p className="text-xs text-celc-muted font-mono">/{video.slug}</p>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <Badge variant="offline">{video.category.name}</Badge>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      {video.isPaid ? (
                        <Badge variant="paid">
                          <Lock className="h-3 w-3" /> Paid
                        </Badge>
                      ) : (
                        <Badge variant="free">
                          <Play className="h-3 w-3" /> Free
                        </Badge>
                      )}
                    </td>
                    <td className="px-5 py-4 font-mono text-xs text-zinc-600">
                      {video.youtubeId}
                    </td>
                    <td className="px-5 py-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openEditVideo(video)}
                          title="Edit video"
                        >
                          <Pencil className="h-4 w-4 text-zinc-600" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeleteVideo(video.id, video.title)}
                          title="Hapus video"
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Create Category Dialog */}
      <Dialog open={catOpen} onOpenChange={setCatOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tambah Kategori Mata Kuliah</DialogTitle>
            <DialogDescription>
              Kategori digunakan untuk tab filter di katalog video dan playlist watch page.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateCategory} className="space-y-4">
            {dialogError && (
              <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-celc-primary-light px-3.5 py-2.5 text-sm text-celc-primary">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{dialogError}</span>
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="cat-name">Nama Kategori</Label>
              <Input
                id="cat-name"
                name="name"
                placeholder="Misal: Kinetika Reaksi & Reaktor"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cat-slug">Slug (opsional)</Label>
              <Input id="cat-slug" name="slug" placeholder="kinetika-reaksi" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cat-desc">Deskripsi (opsional)</Label>
              <Textarea id="cat-desc" name="description" rows={2} />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setCatOpen(false)}>
                Batal
              </Button>
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                Simpan Kategori
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Create / Edit Video Dialog */}
      <Dialog open={videoOpen} onOpenChange={setVideoOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>
              {editingVideo ? "Edit Video Tutorial" : "Tambah Video Tutorial Baru"}
            </DialogTitle>
            <DialogDescription>
              Kamu dapat memasukkan URL YouTube lengkap atau langsung 11 karakter Video ID.
            </DialogDescription>
          </DialogHeader>
          <form key={editingVideo?.id ?? "new-video"} onSubmit={handleSaveVideo} className="space-y-4">
            {dialogError && (
              <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-celc-primary-light px-3.5 py-2.5 text-sm text-celc-primary">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{dialogError}</span>
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="vid-title">Judul Video</Label>
              <Input
                id="vid-title"
                name="title"
                defaultValue={editingVideo?.title ?? ""}
                placeholder="Pengantar Kesetimbangan Fasa"
                required
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="vid-cat">Kategori Mata Kuliah</Label>
                <select
                  id="vid-cat"
                  name="categoryId"
                  defaultValue={editingVideo?.categoryId ?? categories[0]?.id ?? ""}
                  required
                  className="flex h-10 w-full rounded-xl border border-celc-border bg-white px-3 text-sm text-celc-dark focus:outline-none focus:border-celc-primary"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="vid-order">Urutan Materi</Label>
                <Input
                  id="vid-order"
                  name="order"
                  type="number"
                  min={0}
                  defaultValue={editingVideo?.order ?? 1}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="vid-yt">URL / ID YouTube</Label>
                <Input
                  id="vid-yt"
                  name="youtubeId"
                  defaultValue={editingVideo?.youtubeId ?? ""}
                  placeholder="https://youtu.be/xxxx atau dQw4w9WgXcQ"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="vid-slug">Slug (opsional)</Label>
                <Input
                  id="vid-slug"
                  name="slug"
                  defaultValue={editingVideo?.slug ?? ""}
                  placeholder="otomatis-dari-judul"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="vid-desc">Deskripsi Materi</Label>
              <Textarea
                id="vid-desc"
                name="description"
                rows={3}
                defaultValue={editingVideo?.description ?? ""}
                placeholder="Ringkasan topik yang dibahas..."
              />
            </div>

            <label className="flex items-center gap-3 rounded-xl border border-celc-border bg-zinc-50 p-3.5 cursor-pointer">
              <input
                type="checkbox"
                checked={isPaidFlag}
                onChange={(e) => setIsPaidFlag(e.target.checked)}
                className="h-4 w-4 accent-celc-primary"
              />
              <div>
                <p className="text-sm font-semibold text-celc-dark">
                  Video Paid (Member Unlisted)
                </p>
                <p className="text-xs text-celc-muted">
                  Jika aktif, YouTube ID disensor di server untuk user Free & tamu.
                </p>
              </div>
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setVideoOpen(false)}>
                Batal
              </Button>
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                {editingVideo ? "Simpan Perubahan" : "Tambahkan Video"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
