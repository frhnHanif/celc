"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Pencil,
  Trash2,
  Users,
  Calendar,
  MapPin,
  Loader2,
  AlertCircle,
  CheckCircle2,
  MessageCircle,
  Download,
  Mail,
  Copy,
  Check,
} from "lucide-react";
import type { ExamPeriod } from "@prisma/client";
import {
  createOfflineClassAction,
  updateOfflineClassAction,
  deleteOfflineClassAction,
} from "@/actions/admin-classes";
import { EXAM_PERIOD_LABELS } from "@/lib/constants";
import { formatDate, formatRupiah } from "@/lib/utils";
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

interface ParticipantRow {
  id: string;
  createdAt: string;
  user: { name: string; email: string; phone: string | null };
  transaction: { orderCode: string; amount: number; buyerPhone: string | null };
}

interface ClassRow {
  id: string;
  title: string;
  slug: string;
  examPeriod: ExamPeriod;
  description: string;
  syllabus: string | null;
  price: number;
  scheduleDate: string;
  location: string;
  minQuota: number;
  quota: number;
  waGroupLink: string;
  contactEmail: string | null;
  contactWa: string | null;
  isActive: boolean;
  registrations: ParticipantRow[];
}

function toDatetimeLocal(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export function ClassesManager({
  classes,
  adminEmail,
}: {
  classes: ClassRow[];
  adminEmail: string;
}) {
  const router = useRouter();
  const [feedback, setFeedback] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [dialogError, setDialogError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ClassRow | null>(null);
  const [isActiveFlag, setIsActiveFlag] = useState(true);

  const [participantsClass, setParticipantsClass] = useState<ClassRow | null>(null);
  const [copiedList, setCopiedList] = useState(false);

  function openCreate() {
    setEditing(null);
    setIsActiveFlag(true);
    setFeedback(null);
    setDialogError(null);
    setFormOpen(true);
  }

  function openEdit(cls: ClassRow) {
    setEditing(cls);
    setIsActiveFlag(cls.isActive);
    setFeedback(null);
    setDialogError(null);
    setFormOpen(true);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setDialogError(null);
    const formData = new FormData(e.currentTarget);
    formData.set("isActive", String(isActiveFlag));

    const res = editing
      ? await updateOfflineClassAction(editing.id, formData)
      : await createOfflineClassAction(formData);

    setSaving(false);
    if (res.error) {
      setDialogError(res.error);
      return;
    }
    setFeedback({ type: "success", text: res.success ?? "Kelas disimpan." });
    setFormOpen(false);
    router.refresh();
  }

  async function handleDelete(id: string, title: string) {
    if (!confirm(`Hapus kelas "${title}" beserta daftar pesertanya?`)) return;
    setFeedback(null);
    const res = await deleteOfflineClassAction(id);
    if (res.error) {
      setFeedback({ type: "error", text: res.error });
      return;
    }
    setFeedback({ type: "success", text: res.success ?? "Kelas dihapus." });
    router.refresh();
  }

  function buildPlainParticipantText(cls: ClassRow): string {
    const header = `Daftar Peserta Kelas: ${cls.title}\nJadwal: ${formatDate(cls.scheduleDate, true)}\nJumlah: ${cls.registrations.length}/${cls.quota} (Min. ${cls.minQuota})\n`;
    const rows = cls.registrations.map((reg, i) => {
      const phone = reg.transaction.buyerPhone || reg.user.phone || "-";
      return `${i + 1}. ${reg.user.name} | ${reg.user.email} | WA: ${phone} | ${reg.transaction.orderCode}`;
    });
    return `${header}\n${rows.join("\n")}`;
  }

  function handleDownloadCsv(cls: ClassRow) {
    const header = ["No", "Nama", "Email", "WhatsApp", "Order Code", "Nominal"];
    const lines = cls.registrations.map((reg, i) => {
      const phone = reg.transaction.buyerPhone || reg.user.phone || "";
      return [
        i + 1,
        `"${reg.user.name.replace(/"/g, '""')}"`,
        reg.user.email,
        phone,
        reg.transaction.orderCode,
        reg.transaction.amount,
      ].join(",");
    });
    const csv = [header.join(","), ...lines].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `peserta-${cls.slug}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  async function handleCopyList(cls: ClassRow) {
    try {
      await navigator.clipboard.writeText(buildPlainParticipantText(cls));
      setCopiedList(true);
      setTimeout(() => setCopiedList(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-celc-primary">
            Manajemen Kelas
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-celc-dark">
            Kelas Offline UTS/UAS & Peserta
          </h1>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Buat Kelas Offline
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

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {classes.length === 0 ? (
          <Card className="p-10 text-center col-span-full border-dashed">
            <p className="text-sm text-celc-muted">Belum ada kelas offline.</p>
          </Card>
        ) : (
          classes.map((cls) => {
            const filled = cls.registrations.length;
            const minReached = filled >= cls.minQuota;
            return (
              <Card key={cls.id} className="p-6 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant={cls.isActive ? "free" : "neutral"}>
                        {cls.isActive ? "Aktif" : "Nonaktif"}
                      </Badge>
                      <Badge variant="offline">
                        {EXAM_PERIOD_LABELS[cls.examPeriod] ?? cls.examPeriod}
                      </Badge>
                    </div>
                    <Badge variant={filled >= cls.quota ? "danger" : minReached ? "success" : "warning"}>
                      {filled}/{cls.quota} (Min. {cls.minQuota})
                    </Badge>
                  </div>
                  <h3 className="text-lg font-bold text-celc-dark">{cls.title}</h3>
                  <p className="mt-1 text-xl font-extrabold text-celc-primary">
                    {formatRupiah(cls.price)}
                  </p>
                  <div className="mt-3 space-y-1.5 text-xs text-celc-muted">
                    <p className="flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5 text-celc-primary" />
                      {formatDate(cls.scheduleDate, true)}
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-celc-primary" />
                      {cls.location}
                    </p>
                    <p className="flex items-center gap-2 truncate">
                      <MessageCircle className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                      <span className="truncate font-mono">{cls.waGroupLink}</span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-celc-border pt-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setParticipantsClass(cls)}
                  >
                    <Users className="h-4 w-4" />
                    Daftar Peserta ({filled})
                  </Button>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" onClick={() => openEdit(cls)}>
                      <Pencil className="h-4 w-4 text-zinc-600" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(cls.id, cls.title)}
                    >
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })
        )}
      </div>

      {/* Create / Edit Class Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit Kelas Offline" : "Buat Kelas Offline Baru"}
            </DialogTitle>
            <DialogDescription>
              Atur periode UTS/UAS, kuota minimum (syarat dibuka), silabus, dan CP kelas.
            </DialogDescription>
          </DialogHeader>
          <form key={editing?.id ?? "new-class"} onSubmit={handleSubmit} className="space-y-4">
            {dialogError && (
              <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-celc-primary-light px-3.5 py-2.5 text-sm text-celc-primary">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{dialogError}</span>
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="cls-title">Nama Kelas</Label>
              <Input id="cls-title" name="title" defaultValue={editing?.title ?? ""} required />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="cls-period">Periode Kelas</Label>
                <select
                  id="cls-period"
                  name="examPeriod"
                  defaultValue={editing?.examPeriod ?? "uts"}
                  className="flex h-10 w-full rounded-xl border border-celc-border bg-white px-3 text-sm text-celc-dark"
                >
                  <option value="uts">Persiapan UTS</option>
                  <option value="uas">Persiapan UAS</option>
                  <option value="regular">Kelas Reguler</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cls-price">Harga per Orang (Rp)</Label>
                <Input
                  id="cls-price"
                  name="price"
                  type="number"
                  min={1000}
                  defaultValue={editing?.price ?? 85000}
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="cls-min-quota">Kuota Minimum</Label>
                <Input
                  id="cls-min-quota"
                  name="minQuota"
                  type="number"
                  min={1}
                  defaultValue={editing?.minQuota ?? 10}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cls-quota">Kuota Maksimal</Label>
                <Input
                  id="cls-quota"
                  name="quota"
                  type="number"
                  min={1}
                  defaultValue={editing?.quota ?? 30}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cls-slug">Slug (opsional)</Label>
                <Input id="cls-slug" name="slug" defaultValue={editing?.slug ?? ""} />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="cls-date">Jadwal (Tanggal & Jam)</Label>
                <Input
                  id="cls-date"
                  name="scheduleDate"
                  type="datetime-local"
                  defaultValue={editing ? toDatetimeLocal(editing.scheduleDate) : ""}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cls-location">Lokasi</Label>
                <Input
                  id="cls-location"
                  name="location"
                  defaultValue={editing?.location ?? ""}
                  required
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cls-wa">Link Invite Grup WhatsApp Peserta</Label>
              <Input
                id="cls-wa"
                name="waGroupLink"
                type="url"
                defaultValue={editing?.waGroupLink ?? ""}
                placeholder="https://chat.whatsapp.com/..."
                required
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="cls-cp-email">Gmail CP (opsional)</Label>
                <Input
                  id="cls-cp-email"
                  name="contactEmail"
                  type="email"
                  defaultValue={editing?.contactEmail ?? adminEmail}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cls-cp-wa">WhatsApp CP (opsional)</Label>
                <Input
                  id="cls-cp-wa"
                  name="contactWa"
                  defaultValue={editing?.contactWa ?? ""}
                  placeholder="62812..."
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cls-desc">Deskripsi & Teknis (Markdown)</Label>
              <Textarea
                id="cls-desc"
                name="description"
                rows={3}
                defaultValue={editing?.description ?? ""}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cls-syllabus">Silabus Pertemuan (opsional, Markdown)</Label>
              <Textarea
                id="cls-syllabus"
                name="syllabus"
                rows={3}
                defaultValue={editing?.syllabus ?? ""}
                placeholder="- Sesi 1: ...\n- Sesi 2: ..."
              />
            </div>
            <label className="flex items-center gap-3 rounded-xl border border-celc-border bg-zinc-50 p-3 cursor-pointer">
              <input
                type="checkbox"
                checked={isActiveFlag}
                onChange={(e) => setIsActiveFlag(e.target.checked)}
                className="h-4 w-4 accent-celc-primary"
              />
              <span className="text-sm font-semibold text-celc-dark">
                Kelas Aktif (tampil di katalog publik & terima pendaftaran)
              </span>
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
                Batal
              </Button>
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                {editing ? "Simpan Perubahan" : "Buat Kelas"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Participants Dialog with CSV / WA / Gmail Export */}
      <Dialog
        open={Boolean(participantsClass)}
        onOpenChange={(open) => !open && setParticipantsClass(null)}
      >
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Peserta Terdaftar</DialogTitle>
            <DialogDescription>{participantsClass?.title}</DialogDescription>
          </DialogHeader>

          {participantsClass && participantsClass.registrations.length > 0 && (
            <div className="flex flex-wrap gap-2 pb-2 border-b border-celc-border">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleDownloadCsv(participantsClass)}
              >
                <Download className="h-3.5 w-3.5" />
                Export CSV
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleCopyList(participantsClass)}
              >
                {copiedList ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    Disalin
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Salin List WA
                  </>
                )}
              </Button>
              <Button type="button" size="sm" asChild>
                <a
                  href={`mailto:${
                    participantsClass.contactEmail || adminEmail
                  }?subject=${encodeURIComponent(
                    `Rekap Peserta Kelas: ${participantsClass.title}`
                  )}&body=${encodeURIComponent(buildPlainParticipantText(participantsClass))}`}
                >
                  <Mail className="h-3.5 w-3.5" />
                  Kirim ke Gmail Owner
                </a>
              </Button>
            </div>
          )}

          {!participantsClass || participantsClass.registrations.length === 0 ? (
            <p className="py-6 text-center text-sm text-celc-muted">
              Belum ada peserta yang disetujui untuk kelas ini.
            </p>
          ) : (
            <div className="divide-y divide-celc-border max-h-96 overflow-y-auto">
              {participantsClass.registrations.map((reg, i) => (
                <div key={reg.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div>
                    <p className="font-bold text-celc-dark">
                      {i + 1}. {reg.user.name}
                    </p>
                    <p className="text-xs text-celc-muted">
                      {reg.user.email} · WA: {reg.transaction.buyerPhone || reg.user.phone || "-"}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono text-xs font-semibold text-celc-primary">
                      {reg.transaction.orderCode}
                    </p>
                    <p className="text-[11px] text-celc-muted">
                      {formatRupiah(reg.transaction.amount)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
