"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2, Upload, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import type { TeamDivision } from "@prisma/client";
import {
  createTeamMemberAction,
  updateTeamMemberAction,
  deleteTeamMemberAction,
} from "@/actions/admin-team";
import { TEAM_DIVISION_LABELS } from "@/lib/constants";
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
import { SmartImage } from "@/components/ui/smart-image";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface TeamRow {
  id: string;
  name: string;
  roleTitle: string;
  division: TeamDivision;
  photoUrl: string | null;
  expertise: string | null;
  bio: string;
  order: number;
  isVisible: boolean;
}

export function TeamManager({ members }: { members: TeamRow[] }) {
  const router = useRouter();
  const [feedback, setFeedback] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [dialogError, setDialogError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadMeta, setUploadMeta] = useState<string | null>(null);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<TeamRow | null>(null);
  const [photoUrl, setPhotoUrl] = useState("");
  const [isVisible, setIsVisible] = useState(true);

  function openCreate() {
    setEditing(null);
    setPhotoUrl("");
    setUploadMeta(null);
    setIsVisible(true);
    setFeedback(null);
    setDialogError(null);
    setOpen(true);
  }

  function openEdit(m: TeamRow) {
    setEditing(m);
    setPhotoUrl(m.photoUrl ?? "");
    setUploadMeta(null);
    setIsVisible(m.isVisible);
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
      setPhotoUrl(data.url);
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
    fd.set("photoUrl", photoUrl);
    fd.set("isVisible", String(isVisible));

    const res = editing
      ? await updateTeamMemberAction(editing.id, fd)
      : await createTeamMemberAction(fd);

    setSaving(false);
    if (res.error) {
      setDialogError(res.error);
      return;
    }
    setFeedback({ type: "success", text: res.success ?? "Profil tim disimpan." });
    setOpen(false);
    router.refresh();
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Hapus profil "${name}"?`)) return;
    setFeedback(null);
    const res = await deleteTeamMemberAction(id);
    if (res.error) {
      setFeedback({ type: "error", text: res.error });
      return;
    }
    setFeedback({ type: "success", text: res.success ?? "Profil dihapus." });
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-celc-primary">
            Team & Instructors
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-celc-dark">
            Founder, Pengajar & Team Creator
          </h1>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" /> Tambah Anggota Tim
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
        {members.map((m) => (
          <Card key={m.id} className="p-5 flex gap-4 items-start justify-between">
            <div className="flex gap-4 min-w-0">
              <div className="relative h-20 w-20 rounded-2xl overflow-hidden bg-zinc-100 border border-celc-border shrink-0">
                {m.photoUrl && (
                  <SmartImage
                    src={m.photoUrl}
                    alt={m.name}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                )}
              </div>
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap gap-1.5">
                  <Badge variant={m.division === "founder" ? "dark" : m.division === "creator" ? "paid" : "offline"}>
                    {TEAM_DIVISION_LABELS[m.division]}
                  </Badge>
                  {!m.isVisible && <Badge variant="neutral">Tersembunyi</Badge>}
                </div>
                <h3 className="font-bold text-celc-dark">{m.name}</h3>
                <p className="text-xs font-semibold text-celc-primary">{m.roleTitle}</p>
                <p className="text-xs text-celc-muted line-clamp-2">{m.bio}</p>
              </div>
            </div>
            <div className="flex shrink-0">
              <Button variant="ghost" size="icon" onClick={() => openEdit(m)}>
                <Pencil className="h-4 w-4 text-zinc-600" />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => handleDelete(m.id, m.name)}>
                <Trash2 className="h-4 w-4 text-red-600" />
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Anggota Tim" : "Tambah Anggota Tim"}</DialogTitle>
            <DialogDescription>Tampil pada halaman publik /team.</DialogDescription>
          </DialogHeader>
          <form key={editing?.id ?? "new-team"} onSubmit={handleSubmit} className="space-y-4">
            {dialogError && (
              <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-celc-primary-light px-3.5 py-2.5 text-sm text-celc-primary">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{dialogError}</span>
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="t-name">Nama</Label>
                <Input id="t-name" name="name" defaultValue={editing?.name ?? ""} required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="t-div">Divisi</Label>
                <select
                  id="t-div"
                  name="division"
                  defaultValue={editing?.division ?? "instructor"}
                  className="flex h-10 w-full rounded-xl border border-celc-border bg-white px-3 text-sm text-celc-dark"
                >
                  <option value="founder">Founder</option>
                  <option value="instructor">Instructor / Tutor</option>
                  <option value="creator">Team Creator</option>
                </select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="t-role">Peran / Jabatan</Label>
              <Input id="t-role" name="roleTitle" defaultValue={editing?.roleTitle ?? ""} required />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2 space-y-1.5">
                <Label htmlFor="t-exp">Keahlian / Fokus</Label>
                <Input id="t-exp" name="expertise" defaultValue={editing?.expertise ?? ""} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="t-order">Urutan</Label>
                <Input id="t-order" name="order" type="number" min={0} defaultValue={editing?.order ?? 1} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="t-photo">Foto</Label>
              <div className="flex flex-wrap gap-2">
                <Input id="t-photo" value={photoUrl} onChange={(e) => setPhotoUrl(e.target.value)} placeholder="/api/uploads/... atau /images/..." className="flex-1 min-w-[180px]" />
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
              <Label htmlFor="t-bio">Penjelasan / Bio</Label>
              <Textarea id="t-bio" name="bio" rows={3} defaultValue={editing?.bio ?? ""} required />
            </div>
            <label className="flex items-center gap-2 text-sm font-semibold text-celc-dark cursor-pointer">
              <input type="checkbox" checked={isVisible} onChange={(e) => setIsVisible(e.target.checked)} className="h-4 w-4 accent-celc-primary" />
              Tampilkan di halaman /team
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Batal</Button>
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                Simpan Profil
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
