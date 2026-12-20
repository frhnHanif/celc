import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Users,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Mail,
  MessageCircle,
  BookOpen,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth-helpers";
import { getSiteSettings } from "@/lib/settings";
import { EXAM_PERIOD_LABELS } from "@/lib/constants";
import { formatDate, formatRupiah } from "@/lib/utils";
import { PublicShell } from "@/components/layout/public-shell";
import { MarkdownContent } from "@/components/blog/markdown-content";
import { ClassCheckoutButton } from "@/components/classes/class-checkout-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cls = await prisma.offlineClass.findUnique({
    where: { slug },
    select: { title: true },
  });
  return { title: cls?.title ?? "Detail Kelas Offline" };
}

export default async function ClassDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [user, cls, settings] = await Promise.all([
    getCurrentUser(),
    prisma.offlineClass.findUnique({
      where: { slug },
      include: {
        _count: { select: { registrations: true } },
      },
    }),
    getSiteSettings(),
  ]);

  if (!cls) notFound();

  const filled = cls._count.registrations;
  const remaining = Math.max(0, cls.quota - filled);
  const isFull = remaining === 0;
  const minReached = filled >= cls.minQuota;
  const pct = Math.min(100, Math.round((filled / Math.max(1, cls.quota)) * 100));

  const contactEmail = cls.contactEmail || settings.adminEmail;
  const contactWa = (cls.contactWa || settings.adminWa).replace(/[^\d]/g, "");

  let isRegistered = false;
  let pendingOrderCode: string | null = null;

  if (user) {
    const [reg, pendingTx] = await Promise.all([
      prisma.classRegistration.findUnique({
        where: {
          userId_offlineClassId: {
            userId: user.id,
            offlineClassId: cls.id,
          },
        },
        select: { id: true },
      }),
      prisma.transaction.findFirst({
        where: {
          userId: user.id,
          itemType: "offline_class",
          itemId: cls.id,
          status: "pending",
        },
        orderBy: { createdAt: "desc" },
        select: { orderCode: true },
      }),
    ]);
    isRegistered = Boolean(reg);
    pendingOrderCode = pendingTx?.orderCode ?? null;
  }

  return (
    <PublicShell>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-6">
        <Link
          href="/classes"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-celc-muted hover:text-celc-primary transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Daftar Kelas
        </Link>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Left: Details */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <Badge variant="offline">
                  {EXAM_PERIOD_LABELS[cls.examPeriod] ?? "Kelas Intensif Offline"}
                </Badge>
                <Badge variant={isFull ? "danger" : minReached ? "success" : "warning"}>
                  {isFull
                    ? "Kuota Penuh"
                    : minReached
                      ? `Siap Dibuka · Sisa ${remaining} Kursi`
                      : `Menunggu Min. ${cls.minQuota} Peserta`}
                </Badge>
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-celc-dark leading-tight">
                {cls.title}
              </h1>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl border border-celc-border bg-zinc-50 p-4 text-sm">
                <div className="flex items-start gap-3">
                  <Calendar className="h-5 w-5 text-celc-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-celc-muted">Jadwal Pelaksanaan</p>
                    <p className="font-bold text-celc-dark">{formatDate(cls.scheduleDate, true)}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-celc-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-celc-muted">Lokasi</p>
                    <p className="font-bold text-celc-dark">{cls.location}</p>
                  </div>
                </div>
              </div>

              <div className="mt-8">
                <h2 className="text-lg font-bold text-celc-dark mb-4">
                  Informasi & Teknis Kelas
                </h2>
                <MarkdownContent content={cls.description} />
              </div>

              {cls.syllabus && (
                <div className="mt-8 rounded-2xl border border-celc-border bg-zinc-50/70 p-6">
                  <h2 className="inline-flex items-center gap-2 text-lg font-bold text-celc-dark mb-3">
                    <BookOpen className="h-5 w-5 text-celc-primary" />
                    Silabus Pertemuan
                  </h2>
                  <MarkdownContent content={cls.syllabus} />
                </div>
              )}

              {/* CP Section */}
              <div className="mt-8 rounded-2xl border border-red-200/70 bg-celc-primary-light/40 p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-celc-primary mb-2">
                  Contact Person (Konfirmasi List Peserta & Pertanyaan)
                </p>
                <div className="flex flex-wrap gap-3 text-xs">
                  <a
                    href={`mailto:${contactEmail}?subject=${encodeURIComponent(
                      `Pertanyaan Kelas Offline: ${cls.title}`
                    )}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-celc-border bg-white px-3 py-2 font-semibold text-celc-dark hover:border-celc-primary"
                  >
                    <Mail className="h-4 w-4 text-celc-primary" />
                    {contactEmail}
                  </a>
                  <a
                    href={`https://wa.me/${contactWa}?text=${encodeURIComponent(
                      `Halo Admin CELC, saya ingin bertanya tentang kelas offline: ${cls.title}`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 font-semibold text-white hover:bg-emerald-700"
                  >
                    <MessageCircle className="h-4 w-4" />
                    WhatsApp CP
                  </a>
                </div>
              </div>
            </Card>
          </div>

          {/* Right: Registration Card */}
          <div className="lg:col-span-1">
            <Card className="sticky top-28 p-6 space-y-5 shadow-md">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-celc-muted">
                  Biaya Pendaftaran (1x Bayar / Kelas)
                </p>
                <p className="mt-1 text-3xl font-extrabold text-celc-dark">
                  {formatRupiah(cls.price)}
                </p>
                <p className="mt-1 text-xs text-celc-muted">
                  + 3 digit kode unik saat checkout manual
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-zinc-700">
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-celc-primary" />
                    Kuota Peserta
                  </span>
                  <span>
                    {filled} / {cls.quota} (Min. {cls.minQuota})
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-zinc-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      minReached ? "bg-emerald-600" : "bg-celc-primary"
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="text-[11px] text-celc-muted">
                  {minReached
                    ? "Kuota minimum terpenuhi — kelas dipastikan berjalan!"
                    : `Kurang ${Math.max(0, cls.minQuota - filled)} peserta untuk mencapai kuota minimum.`}
                </p>
              </div>

              <div className="pt-2">
                {isRegistered ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm font-semibold text-emerald-800">
                      <CheckCircle2 className="h-5 w-5 shrink-0" />
                      Kamu sudah terdaftar di kelas ini!
                    </div>
                    <Button variant="outline" className="w-full" asChild>
                      <Link href="/dashboard/classes">Buka Tiket & Grup WA</Link>
                    </Button>
                  </div>
                ) : pendingOrderCode ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm font-semibold text-amber-800">
                      <Clock className="h-5 w-5 shrink-0" />
                      Ada transaksi pending untuk kelas ini.
                    </div>
                    <Button variant="accent" className="w-full" asChild>
                      <Link href={`/checkout/${pendingOrderCode}`}>Lanjutkan Pembayaran</Link>
                    </Button>
                  </div>
                ) : !user ? (
                  <div className="space-y-2.5">
                    <Button size="lg" className="w-full" asChild>
                      <Link href={`/login?callbackUrl=/classes/${cls.slug}`}>
                        Masuk untuk Mendaftar
                      </Link>
                    </Button>
                    <Button variant="outline" className="w-full" asChild>
                      <Link href="/register">Belum punya akun? Daftar</Link>
                    </Button>
                  </div>
                ) : !cls.isActive ? (
                  <Button disabled size="lg" className="w-full">
                    Pendaftaran Ditutup
                  </Button>
                ) : (
                  <ClassCheckoutButton
                    offlineClassId={cls.id}
                    disabled={isFull}
                    defaultPhone={user.phone ?? ""}
                    label={isFull ? "Kuota Kelas Penuh" : "Daftar Kelas Sekarang"}
                  />
                )}
              </div>

              <div className="flex items-start gap-2.5 border-t border-celc-border pt-4 text-xs text-celc-muted">
                <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  Link grup WhatsApp peserta otomatis terbuka di menu <strong>Kelas Saya</strong>{" "}
                  setelah pembayaran diverifikasi Superadmin.
                </span>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </PublicShell>
  );
}
