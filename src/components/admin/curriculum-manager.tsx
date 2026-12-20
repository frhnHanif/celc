"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import {
  createCourseAction,
  updateCourseAction,
  deleteCourseAction,
} from "@/actions/admin-curriculum";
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

interface CourseRow {
  id: string;
  code: string;
  name: string;
  semester: number;
  credits: number;
  isElective: boolean;
  summary: string;
  syllabus: string;
  cpmk: string;
  references: string;
  ebooks: string | null;
  categoryId: string | null;
  isActive: boolean;
  order: number;
  category: { name: string } | null;
}

export function CurriculumManager({
  courses,
  categories,
}: {
  courses: CourseRow[];
  categories: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [feedback, setFeedback] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [dialogError, setDialogError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<CourseRow | null>(null);
  const [isElective, setIsElective] = useState(false);
  const [isActive, setIsActive] = useState(true);

  function openCreate() {
    setEditing(null);
    setIsElective(false);
    setIsActive(true);
    setFeedback(null);
    setDialogError(null);
    setOpen(true);
  }

  function openEdit(c: CourseRow) {
    setEditing(c);
    setIsElective(c.isElective);
    setIsActive(c.isActive);
    setFeedback(null);
    setDialogError(null);
    setOpen(true);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setDialogError(null);
    const fd = new FormData(e.currentTarget);
    fd.set("isElective", String(isElective));
    fd.set("isActive", String(isActive));

    const res = editing
      ? await updateCourseAction(editing.id, fd)
      : await createCourseAction(fd);

    setSaving(false);
    if (res.error) {
      setDialogError(res.error);
      return;
    }
    setFeedback({ type: "success", text: res.success ?? "Mata kuliah disimpan." });
    setOpen(false);
    router.refresh();
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Hapus mata kuliah "${name}"?`)) return;
    setFeedback(null);
    const res = await deleteCourseAction(id);
    if (res.error) {
      setFeedback({ type: "error", text: res.error });
      return;
    }
    setFeedback({ type: "success", text: res.success ?? "Mata kuliah dihapus." });
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-celc-primary">
            Kurikulum Ala SIX ITB
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-celc-dark">
            Kurikulum, Silabus & Referensi
          </h1>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" /> Tambah Mata Kuliah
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

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-celc-border bg-zinc-50 text-xs uppercase tracking-wider text-celc-muted">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Kode</th>
                <th className="px-5 py-3.5 font-semibold">Mata Kuliah</th>
                <th className="px-5 py-3.5 font-semibold">Semester</th>
                <th className="px-5 py-3.5 font-semibold">SKS</th>
                <th className="px-5 py-3.5 font-semibold">Tautan Video</th>
                <th className="px-5 py-3.5 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-celc-border">
              {courses.map((c) => (
                <tr key={c.id} className="hover:bg-zinc-50/70">
                  <td className="px-5 py-4 font-mono text-xs font-bold text-celc-dark">
                    {c.code}
                  </td>
                  <td className="px-5 py-4">
                    <p className="font-bold text-celc-dark">{c.name}</p>
                    <p className="text-xs text-celc-muted line-clamp-1">{c.summary}</p>
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap">
                    <Badge variant={c.isElective ? "paid" : "offline"}>
                      {c.isElective ? "Pilihan" : `Semester ${c.semester}`}
                    </Badge>
                  </td>
                  <td className="px-5 py-4 font-mono text-xs">{c.credits}</td>
                  <td className="px-5 py-4 text-xs text-celc-muted">
                    {c.category?.name ?? "-"}
                  </td>
                  <td className="px-5 py-4 text-right whitespace-nowrap">
                    <Button variant="ghost" size="icon" onClick={() => openEdit(c)}>
                      <Pencil className="h-4 w-4 text-zinc-600" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(c.id, c.name)}>
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Mata Kuliah" : "Tambah Mata Kuliah"}</DialogTitle>
            <DialogDescription>
              Isi kode MK, silabus, CPMK, referensi buku, dan e-book untuk tampil rapi di /curriculum.
            </DialogDescription>
          </DialogHeader>
          <form key={editing?.id ?? "new-course"} onSubmit={handleSubmit} className="space-y-4">
            {dialogError && (
              <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-celc-primary-light px-3.5 py-2.5 text-sm text-celc-primary">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{dialogError}</span>
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="c-code">Kode MK</Label>
                <Input id="c-code" name="code" defaultValue={editing?.code ?? ""} placeholder="TK2201" required />
              </div>
              <div className="sm:col-span-2 space-y-1.5">
                <Label htmlFor="c-name">Nama Mata Kuliah</Label>
                <Input id="c-name" name="name" defaultValue={editing?.name ?? ""} required />
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 items-end">
              <div className="space-y-1.5">
                <Label htmlFor="c-sem">Semester</Label>
                <Input id="c-sem" name="semester" type="number" min={1} max={8} defaultValue={editing?.semester || 1} disabled={isElective} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="c-sks">SKS</Label>
                <Input id="c-sks" name="credits" type="number" min={1} max={12} defaultValue={editing?.credits ?? 3} required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="c-order">Urutan</Label>
                <Input id="c-order" name="order" type="number" min={0} defaultValue={editing?.order ?? 1} />
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold text-celc-dark pb-2.5 cursor-pointer">
                <input type="checkbox" checked={isElective} onChange={(e) => setIsElective(e.target.checked)} className="h-4 w-4 accent-celc-primary" />
                MK Pilihan
              </label>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="c-cat">Tautan Kategori Video (opsional)</Label>
              <select
                id="c-cat"
                name="categoryId"
                defaultValue={editing?.categoryId ?? ""}
                className="flex h-10 w-full rounded-xl border border-celc-border bg-white px-3 text-sm text-celc-dark"
              >
                <option value="">-- Tidak terhubung --</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="c-summary">Ringkasan Mata Kuliah</Label>
              <Textarea id="c-summary" name="summary" rows={2} defaultValue={editing?.summary ?? ""} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="c-syllabus">Silabus & Pokok Bahasan</Label>
              <Textarea id="c-syllabus" name="syllabus" rows={3} defaultValue={editing?.syllabus ?? ""} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="c-cpmk">CPMK (Capaian Pembelajaran)</Label>
              <Textarea id="c-cpmk" name="cpmk" rows={2} defaultValue={editing?.cpmk ?? ""} required />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="c-refs">Referensi / Buku Teks</Label>
                <Textarea id="c-refs" name="references" rows={3} defaultValue={editing?.references ?? ""} required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="c-ebooks">E-Book & Sumber Belajar</Label>
                <Textarea id="c-ebooks" name="ebooks" rows={3} defaultValue={editing?.ebooks ?? ""} />
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm font-semibold text-celc-dark cursor-pointer">
              <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="h-4 w-4 accent-celc-primary" />
              Aktif (tampil di halaman publik /curriculum)
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Batal</Button>
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                Simpan Mata Kuliah
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
