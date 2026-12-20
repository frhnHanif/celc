import type { Metadata } from "next";
import Link from "next/link";
import { Calendar, MapPin, Users, ArrowRight, Mail, MessageCircle, Info } from "lucide-react";
import type { ExamPeriod } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSiteSettings } from "@/lib/settings";
import { EXAM_PERIOD_LABELS } from "@/lib/constants";
import { cn, formatDate, formatRupiah, stripMarkdown } from "@/lib/utils";
import { PublicShell } from "@/components/layout/public-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Kelas Offline UTS/UAS",
  description: "Jadwal kelas tatap muka intensif persiapan UTS & UAS Teknik Kimia.",
};

export const dynamic = "force-dynamic";

export default async function ClassesPage({
  searchParams,
}: {
  searchParams: Promise<{ period?: string }>;
}) {
  const { period } = await searchParams;
  const activePeriod =
    period === "uts" || period === "uas" || period === "regular"
      ? (period as ExamPeriod)
      : undefined;

  const [classes, settings] = await Promise.all([
    prisma.offlineClass.findMany({
      where: {
        isActive: true,
        ...(activePeriod ? { examPeriod: activePeriod } : {}),
      },
      orderBy: { scheduleDate: "asc" },
      include: {
        _count: { select: { registrations: true } },
      },
    }),
    getSiteSettings(),
  ]);

  return (
    <PublicShell>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 space-y-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-celc-primary mb-2">
            Offline Intensive Classes · Periode UTS / UAS
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-celc-dark">
            Kelas Tatap Muka Persiapan UTS & UAS
          </h1>
          <p className="mt-2.5 max-w-2xl text-base text-celc-muted">
            Sistem <strong>1x bayar untuk 1 kelas</strong>. Kelas resmi dibuka setelah kuota minimum
            peserta terpenuhi.
          </p>
        </div>

        {/* Technical Guide & CP Banner */}
        <Card className="border-red-200/80 bg-celc-primary-light/40 p-5 sm:p-6">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
            <div className="space-y-2 max-w-3xl">
              <h2 className="inline-flex items-center gap-2 text-sm font-bold text-celc-primary">
                <Info className="h-4 w-4" />
                Teknis Pendaftaran & Ketentuan Kuota Minimum
              </h2>
              <p className="text-xs sm:text-sm text-zinc-700 whitespace-pre-line leading-relaxed">
                {settings.offlineClassGuide}
              </p>
            </div>
            <div className="flex flex-col gap-2 shrink-0 text-xs">
              <a
                href={`mailto:${settings.adminEmail}`}
                className="inline-flex items-center gap-2 rounded-xl border border-celc-border bg-white px-3.5 py-2 font-semibold text-celc-dark hover:border-celc-primary transition-colors"
              >
                <Mail className="h-4 w-4 text-celc-primary" />
                {settings.adminEmail}
              </a>
              <a
                href={`https://wa.me/${settings.adminWa.replace(/[^\d]/g, "")}?text=${encodeURIComponent(
                  "Halo Admin CELC, saya ingin bertanya mengenai kelas offline UTS/UAS."
                )}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-3.5 py-2 font-semibold text-white hover:bg-emerald-700 transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                Tanya via WhatsApp
              </a>
            </div>
          </div>
        </Card>

        {/* Period Filter */}
        <div className="flex flex-wrap gap-2">
          {[
            { key: undefined, label: "Semua Periode" },
            { key: "uts", label: "Persiapan UTS" },
            { key: "uas", label: "Persiapan UAS" },
            { key: "regular", label: "Reguler" },
          ].map((tab) => {
            const active = activePeriod === tab.key;
            return (
              <Link
                key={tab.label}
                href={tab.key ? `/classes?period=${tab.key}` : "/classes"}
                className={cn(
                  "rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
                  active
                    ? "border-celc-primary bg-celc-primary text-white shadow-sm"
                    : "border-celc-border bg-white text-zinc-700 hover:bg-zinc-50"
                )}
              >
                {tab.label}
              </Link>
            );
          })}
        </div>

        {classes.length === 0 ? (
          <Card className="p-14 text-center border-dashed">
            <p className="text-base font-bold text-celc-dark">
              Belum ada jadwal kelas offline aktif untuk periode ini.
            </p>
            <p className="mt-1 text-sm text-celc-muted">
              Coba pilih periode lain atau lihat opsi{" "}
              <Link href="/private-class" className="text-celc-primary font-semibold hover:underline">
                Private & Group Class
              </Link>
              .
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {classes.map((cls) => {
              const filled = cls._count.registrations;
              const remaining = Math.max(0, cls.quota - filled);
              const pct = Math.min(100, Math.round((filled / Math.max(1, cls.quota)) * 100));
              const minReached = filled >= cls.minQuota;
              const isFull = remaining === 0;

              return (
                <Card
                  key={cls.id}
                  className="flex flex-col justify-between p-6 transition-all hover:-translate-y-0.5 hover:shadow-md hover:border-zinc-300"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                      <Badge variant="offline">
                        {EXAM_PERIOD_LABELS[cls.examPeriod] ?? "Kelas Offline"}
                      </Badge>
                      <Badge variant={isFull ? "danger" : minReached ? "success" : "warning"}>
                        {isFull
                          ? "Penuh"
                          : minReached
                            ? "Siap Dibuka"
                            : `Min. ${cls.minQuota} peserta`}
                      </Badge>
                    </div>

                    <h2 className="text-xl font-bold text-celc-dark leading-snug mb-2">
                      {cls.title}
                    </h2>
                    <p className="text-sm text-celc-muted line-clamp-2 mb-5">
                      {stripMarkdown(cls.description, 120)}
                    </p>

                    <div className="space-y-2.5 text-sm text-zinc-700 mb-5">
                      <div className="flex items-center gap-2.5">
                        <Calendar className="h-4 w-4 text-celc-primary shrink-0" />
                        <span>{formatDate(cls.scheduleDate, true)}</span>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <MapPin className="h-4 w-4 text-celc-primary shrink-0 mt-0.5" />
                        <span>{cls.location}</span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <Users className="h-4 w-4 text-celc-primary shrink-0" />
                        <span>
                          {filled} / {cls.quota} peserta (Min. {cls.minQuota})
                        </span>
                      </div>
                    </div>

                    <div className="mb-6">
                      <div className="h-2 w-full rounded-full bg-zinc-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            minReached ? "bg-emerald-600" : "bg-celc-primary"
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <p className="mt-1.5 text-[11px] text-celc-muted">
                        {minReached
                          ? `Kuota minimum terpenuhi · Sisa ${remaining} kursi`
                          : `Butuh ${Math.max(0, cls.minQuota - filled)} peserta lagi agar kelas dibuka`}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-celc-border pt-4">
                    <div>
                      <p className="text-[11px] font-medium text-celc-muted">1x Bayar / Kelas</p>
                      <p className="text-xl font-extrabold text-celc-dark">
                        {formatRupiah(cls.price)}
                      </p>
                    </div>
                    <Button asChild>
                      <Link href={`/classes/${cls.slug}`}>
                        {isFull ? "Lihat Detail" : "Daftar"}
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </PublicShell>
  );
}
