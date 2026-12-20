"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Save,
  Upload,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Building2,
  QrCode,
  MessageCircle,
  Crown,
  Mail,
  HardDrive,
} from "lucide-react";
import {
  updatePaymentSettingsAction,
  updateClassSettingsAction,
  updateFounderSettingsAction,
  updateAboutSettingsAction,
} from "@/actions/admin-settings";
import type { SiteSettings } from "@/lib/settings";
import type { StorageUsageSummary } from "@/lib/storage";
import {
  formatBytes,
  QRIS_UPLOAD_HINT_TEXT,
  UPLOAD_HINT_TEXT,
  uploadImageFile,
} from "@/lib/image-optimize-client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { SmartImage } from "@/components/ui/smart-image";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const FOLDER_LABELS: Record<string, string> = {
  articles: "Artikel Blog",
  products: "Produk & Merch",
  avatars: "Tim, Founder & Testimoni",
  gallery: "Galeri Mengajar",
  proofs: "Bukti Transfer",
  qris: "QRIS Statis",
};

export function SettingsForm({
  initial,
  storageSummary,
}: {
  initial: SiteSettings;
  storageSummary: StorageUsageSummary;
}) {
  const router = useRouter();
  const [qrisUrl, setQrisUrl] = useState(initial.qrisUrl);
  const [founderPhoto, setFounderPhoto] = useState(initial.founderProfile.photoUrl);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<"qris" | "founder" | null>(null);
  const [uploadMeta, setUploadMeta] = useState<{ qris?: string; founder?: string }>({});
  const [feedback, setFeedback] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const usagePercent = Math.min(
    100,
    Math.round((storageSummary.totalBytes / Math.max(1, storageSummary.quotaBytes)) * 1000) / 10
  );

  async function handleImageUpload(
    e: React.ChangeEvent<HTMLInputElement>,
    target: "qris" | "founder"
  ) {
    const inputEl = e.target;
    const file = inputEl.files?.[0];
    if (!file) return;
    setUploading(target);
    setFeedback(null);
    try {
      const data = await uploadImageFile(file, target);
      if (target === "qris") {
        setQrisUrl(data.url);
      } else {
        setFounderPhoto(data.url);
      }
      if (data.sizeBytes && data.width && data.height) {
        setUploadMeta((prev) => ({
          ...prev,
          [target]: `Terkompresi: ${formatBytes(data.sizeBytes!)} · ${data.width}×${data.height}px WebP`,
        }));
      }
    } catch (error) {
      setFeedback({
        type: "error",
        text: error instanceof Error ? error.message : "Gagal mengunggah gambar.",
      });
    } finally {
      setUploading(null);
      inputEl.value = "";
    }
  }

  async function runSave(
    e: React.FormEvent<HTMLFormElement>,
    actionFn: (fd: FormData) => Promise<{ error?: string; success?: string }>,
    extras?: Record<string, string>
  ) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    const fd = new FormData(e.currentTarget);
    if (extras) {
      for (const [k, v] of Object.entries(extras)) fd.set(k, v);
    }
    const res = await actionFn(fd);
    setSaving(false);
    if (res.error) {
      setFeedback({ type: "error", text: res.error });
      return;
    }
    setFeedback({ type: "success", text: res.success ?? "Pengaturan disimpan." });
    router.refresh();
  }

  const faqsText = initial.privateClassConfig.faqs
    .map((f) => `Q: ${f.q}\nA: ${f.a}`)
    .join("\n\n");

  const milestonesText = initial.founderProfile.milestones
    .map((m) => `${m.year} | ${m.title} | ${m.detail}`)
    .join("\n");

  const logoMeaningText = initial.aboutUsConfig.logoMeaning
    .map((m) => `${m.element} | ${m.meaning}`)
    .join("\n");

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-celc-primary">
          Kontrol Owner · Self-Service
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-celc-dark">
          Pengaturan Situs Dinamis
        </h1>
        <p className="mt-1 text-sm text-celc-muted">
          Kelola mandiri rekening, QRIS, link grup WA Member Paid, harga bulanan/semester,
          ketentuan kelas, profil Founder, hingga About Us.
        </p>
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

      <Tabs defaultValue="payment">
        <TabsList className="flex flex-wrap h-auto gap-1">
          <TabsTrigger value="payment">Pembayaran & Grup WA</TabsTrigger>
          <TabsTrigger value="classes">Kelas & Private</TabsTrigger>
          <TabsTrigger value="founder">Profil Founder</TabsTrigger>
          <TabsTrigger value="about">About Us</TabsTrigger>
        </TabsList>

        {/* Tab 1: Payment, Prices & Member WA Group */}
        <TabsContent value="payment">
          <form
            onSubmit={(e) => runSave(e, updatePaymentSettingsAction, { qrisUrl })}
            className="space-y-6"
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Building2 className="h-4 w-4 text-celc-primary" />
                  Informasi Rekening Bank (BANK_INFO)
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="bankName">Nama Bank</Label>
                    <Input id="bankName" name="bankName" defaultValue={initial.bankInfo.bankName} required />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="accountNumber">Nomor Rekening</Label>
                    <Input id="accountNumber" name="accountNumber" defaultValue={initial.bankInfo.accountNumber} required />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="accountHolder">Atas Nama</Label>
                  <Input id="accountHolder" name="accountHolder" defaultValue={initial.bankInfo.accountHolder} required />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <QrCode className="h-4 w-4 text-celc-primary" />
                  Gambar QRIS Statis
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  <Input value={qrisUrl} onChange={(e) => setQrisUrl(e.target.value)} placeholder="/api/uploads/... atau https://..." className="flex-1 min-w-[200px]" />
                  <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-celc-border bg-zinc-50 px-3.5 text-sm font-semibold text-celc-dark hover:bg-zinc-100">
                    {uploading === "qris" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                    Upload QRIS
                    <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => handleImageUpload(e, "qris")} className="hidden" />
                  </label>
                </div>
                <p className="text-[11px] text-celc-muted">{QRIS_UPLOAD_HINT_TEXT}</p>
                {uploadMeta.qris && (
                  <p className="text-[11px] font-semibold text-emerald-700">{uploadMeta.qris}</p>
                )}
                {qrisUrl && (
                  <div className="relative h-48 w-48 overflow-hidden rounded-lg border border-celc-border bg-white p-2">
                    <SmartImage
                      src={qrisUrl}
                      alt="Preview QRIS"
                      fill
                      sizes="192px"
                      forceUnoptimized
                      className="object-contain p-1"
                    />
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <MessageCircle className="h-4 w-4 text-emerald-600" />
                  Kontak Owner & Link Grup WA Member Paid
                </CardTitle>
                <CardDescription>
                  Link grup WhatsApp ini tampil sebagai tombol <strong>Gabung Grup WA Member Paid</strong> di Dashboard user berstatus Paid aktif.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="adminWa">WhatsApp Owner (628xxx)</Label>
                    <Input id="adminWa" name="adminWa" defaultValue={initial.adminWa} required />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="adminEmail" className="inline-flex items-center gap-1">
                      <Mail className="h-3.5 w-3.5 text-celc-primary" /> Gmail Owner (Rekap Kelas)
                    </Label>
                    <Input id="adminEmail" name="adminEmail" type="email" defaultValue={initial.adminEmail} required />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="memberWaGroupLink">Link Grup WhatsApp Member Paid (Diskusi Anytime)</Label>
                  <Input
                    id="memberWaGroupLink"
                    name="memberWaGroupLink"
                    type="url"
                    defaultValue={initial.memberWaGroupLink}
                    placeholder="https://chat.whatsapp.com/..."
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Crown className="h-4 w-4 text-celc-accent" />
                  Harga Paket Membership Paid
                </CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="membershipMonthlyPrice">Paket Bulanan / 1 Bulan (Rp)</Label>
                  <Input
                    id="membershipMonthlyPrice"
                    name="membershipMonthlyPrice"
                    type="number"
                    min={5000}
                    defaultValue={initial.membershipMonthlyPrice}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="membershipSemesterPrice">Paket Per-Semester / 6 Bulan (Rp)</Label>
                  <Input
                    id="membershipSemesterPrice"
                    name="membershipSemesterPrice"
                    type="number"
                    min={10000}
                    defaultValue={initial.membershipSemesterPrice}
                    required
                  />
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-end">
              <Button type="submit" size="lg" disabled={saving}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Simpan Pengaturan Pembayaran
              </Button>
            </div>
          </form>

          <Card className="mt-6">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <HardDrive className="h-4 w-4 text-celc-primary" />
                  Monitoring Storage Media
                </CardTitle>
                <Badge variant={storageSummary.isVercelBlobConfigured ? "success" : "warning"}>
                  {storageSummary.isVercelBlobConfigured
                    ? "Vercel Blob Aktif"
                    : "Mode Lokal Development"}
                </Badge>
              </div>
              <CardDescription>
                Pelacakan real-time gambar WebP yang tersimpan melalui tabel MediaAsset (estimasi batas Hobby Free Tier 1 GB).
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-celc-dark">
                  <span>
                    {formatBytes(storageSummary.totalBytes)} terpakai dari {formatBytes(storageSummary.quotaBytes)}
                  </span>
                  <span className="font-mono text-celc-muted">
                    {storageSummary.totalFiles} file · {usagePercent}%
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-100 border border-celc-border">
                  <div
                    className={`h-full rounded-full transition-all ${
                      usagePercent >= 80
                        ? "bg-red-600"
                        : usagePercent >= 50
                          ? "bg-celc-accent"
                          : "bg-emerald-600"
                    }`}
                    style={{ width: `${Math.max(usagePercent > 0 ? 1.5 : 0, usagePercent)}%` }}
                  />
                </div>
              </div>

              {storageSummary.folders.length === 0 ? (
                <p className="rounded-xl border border-dashed border-celc-border px-4 py-4 text-center text-xs text-celc-muted">
                  Belum ada file media baru yang tercatat di MediaAsset.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {storageSummary.folders.map((item) => (
                    <div
                      key={item.folder}
                      className="flex items-center justify-between rounded-xl border border-celc-border bg-zinc-50 px-3.5 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-celc-dark truncate">
                          {FOLDER_LABELS[item.folder] ?? item.folder}
                        </p>
                        <p className="font-mono text-[10px] text-celc-muted">
                          {item.folder}/ · {item.fileCount} file
                        </p>
                      </div>
                      <span className="font-mono text-xs font-semibold text-celc-primary shrink-0">
                        {formatBytes(item.sizeBytes)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 2: Offline Class Guide & Private/Group Class */}
        <TabsContent value="classes">
          <form onSubmit={(e) => runSave(e, updateClassSettingsAction)} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Ketentuan Teknis Kelas Offline UTS/UAS</CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea name="offlineClassGuide" rows={5} defaultValue={initial.offlineClassGuide} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Halaman Private & Group Class (/private-class)</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Judul Private Class</Label>
                    <Input name="privateTitle" defaultValue={initial.privateClassConfig.privateTitle} required />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Label Biaya Private</Label>
                    <Input name="privatePrice" defaultValue={initial.privateClassConfig.privatePrice} required />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Detail Private Class (Markdown)</Label>
                  <Textarea name="privateDetails" rows={4} defaultValue={initial.privateClassConfig.privateDetails} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Judul Group Class</Label>
                    <Input name="groupTitle" defaultValue={initial.privateClassConfig.groupTitle} required />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Label Biaya Group</Label>
                    <Input name="groupPrice" defaultValue={initial.privateClassConfig.groupPrice} required />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Detail Group Class (Markdown)</Label>
                  <Textarea name="groupDetails" rows={4} defaultValue={initial.privateClassConfig.groupDetails} />
                </div>
                <div className="space-y-1.5">
                  <Label>Catatan Teknis & Anti-Joki</Label>
                  <Textarea name="technicalNotes" rows={2} defaultValue={initial.privateClassConfig.technicalNotes} />
                </div>
                <div className="space-y-1.5">
                  <Label>FAQ (pisahkan tiap FAQ dengan 1 baris kosong, format Q: / A:)</Label>
                  <Textarea name="faqsText" rows={8} defaultValue={faqsText} className="font-mono text-xs" />
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-end">
              <Button type="submit" size="lg" disabled={saving}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Simpan Pengaturan Kelas
              </Button>
            </div>
          </form>
        </TabsContent>

        {/* Tab 3: Founder Profile */}
        <TabsContent value="founder">
          <form
            onSubmit={(e) => runSave(e, updateFounderSettingsAction, { photoUrl: founderPhoto })}
            className="space-y-6"
          >
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Profil Founder (/founder)</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Nama & Gelar</Label>
                    <Input name="name" defaultValue={initial.founderProfile.name} required />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Sub-Judul / Peran</Label>
                    <Input name="title" defaultValue={initial.founderProfile.title} required />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Foto Founder</Label>
                  <div className="flex flex-wrap gap-2">
                    <Input value={founderPhoto} onChange={(e) => setFounderPhoto(e.target.value)} className="flex-1 min-w-[200px]" />
                    <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-celc-border bg-zinc-50 px-3.5 text-sm font-semibold text-celc-dark hover:bg-zinc-100">
                      {uploading === "founder" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                      Upload Foto
                      <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => handleImageUpload(e, "founder")} className="hidden" />
                    </label>
                  </div>
                  <p className="text-[11px] text-celc-muted">{UPLOAD_HINT_TEXT}</p>
                  {uploadMeta.founder && (
                    <p className="text-[11px] font-semibold text-emerald-700">{uploadMeta.founder}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label>Tagline</Label>
                  <Input name="tagline" defaultValue={initial.founderProfile.tagline} />
                </div>
                <div className="space-y-1.5">
                  <Label>Bidang Keahlian</Label>
                  <Input name="expertise" defaultValue={initial.founderProfile.expertise} />
                </div>
                <div className="space-y-1.5">
                  <Label>Bio Lengkap</Label>
                  <Textarea name="bio" rows={4} defaultValue={initial.founderProfile.bio} required />
                </div>
                <div className="space-y-1.5">
                  <Label>Milestone (1 per baris, format: Tahun | Judul | Keterangan)</Label>
                  <Textarea name="milestonesText" rows={5} defaultValue={milestonesText} className="font-mono text-xs" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Pengalaman Mengajar (1 per baris)</Label>
                    <Textarea name="teachingText" rows={4} defaultValue={initial.founderProfile.teachingExperience.join("\n")} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Fokus Riset (1 per baris)</Label>
                    <Textarea name="researchText" rows={4} defaultValue={initial.founderProfile.researchFocus.join("\n")} />
                  </div>
                </div>
              </CardContent>
            </Card>
            <div className="flex justify-end">
              <Button type="submit" size="lg" disabled={saving}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Simpan Profil Founder
              </Button>
            </div>
          </form>
        </TabsContent>

        {/* Tab 4: About Us */}
        <TabsContent value="about">
          <form onSubmit={(e) => runSave(e, updateAboutSettingsAction)} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Konten Halaman About Us (/about)</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <Label>Sekilas Mengenai CELC</Label>
                  <Textarea name="intro" rows={3} defaultValue={initial.aboutUsConfig.intro} required />
                </div>
                <div className="space-y-1.5">
                  <Label>Visi</Label>
                  <Textarea name="vision" rows={2} defaultValue={initial.aboutUsConfig.vision} required />
                </div>
                <div className="space-y-1.5">
                  <Label>Misi (1 poin per baris)</Label>
                  <Textarea name="missionText" rows={4} defaultValue={initial.aboutUsConfig.mission.join("\n")} />
                </div>
                <div className="space-y-1.5">
                  <Label>Makna Visual Logo (1 per baris, format: Elemen | Makna)</Label>
                  <Textarea name="logoMeaningText" rows={4} defaultValue={logoMeaningText} className="font-mono text-xs" />
                </div>
              </CardContent>
            </Card>
            <div className="flex justify-end">
              <Button type="submit" size="lg" disabled={saving}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Simpan About Us
              </Button>
            </div>
          </form>
        </TabsContent>
      </Tabs>
    </div>
  );
}
