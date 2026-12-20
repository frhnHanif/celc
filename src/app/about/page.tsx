import type { Metadata } from "next";
import Link from "next/link";
import { FlaskConical, Target, CheckCircle2, BookOpen, ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSiteSettings } from "@/lib/settings";
import { PublicShell } from "@/components/layout/public-shell";
import { GalleryShowcase } from "@/components/about/gallery-showcase";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "About Us & Dokumentasi",
  description:
    "Mengenal CELC, makna visual logo, visi & misi, dokumentasi mengajar online/offline, dan tautan ke peta kurikulum Teknik Kimia.",
};

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const [settings, gallery] = await Promise.all([
    getSiteSettings(),
    prisma.galleryItem.findMany({
      where: { isVisible: true },
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    }),
  ]);

  const about = settings.aboutUsConfig;
  const serializedGallery = gallery.map((g) => ({
    id: g.id,
    title: g.title,
    caption: g.caption,
    imageUrl: g.imageUrl,
    mode: g.mode,
    takenAt: g.takenAt ? g.takenAt.toISOString() : null,
  }));

  return (
    <PublicShell>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 space-y-14">
        {/* Intro */}
        <section className="max-w-3xl space-y-4">
          <Badge variant="offline">About CELC</Badge>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-celc-dark leading-tight">
            Ruang Belajar <span className="text-celc-primary">Teknik Kimia</span> yang Rapi,
            Sistematis & Berintegritas.
          </h1>
          <p className="text-base sm:text-lg text-celc-muted leading-relaxed">{about.intro}</p>
        </section>

        {/* Vision & Mission */}
        <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Card className="p-6 sm:p-8 bg-celc-dark text-white space-y-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-celc-accent text-celc-dark">
              <Target className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-extrabold">Visi Kami</h2>
            <p className="text-sm sm:text-base text-zinc-200 leading-relaxed">{about.vision}</p>
          </Card>

          <Card className="p-6 sm:p-8 space-y-4">
            <h2 className="text-xl font-extrabold text-celc-dark">Misi CELC</h2>
            <ul className="space-y-3 text-sm text-zinc-700">
              {about.mission.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-celc-primary shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Card>
        </section>

        {/* Logo & Makna Visual */}
        <section className="space-y-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-celc-primary mb-1">
              Identitas Brand
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-celc-dark">
              Logo & Makna Visual CELC
            </h2>
          </div>

          <Card className="p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
            <div className="flex flex-col items-center justify-center rounded-3xl border border-celc-border bg-celc-background p-10">
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-celc-primary text-white shadow-lg mb-4">
                <FlaskConical className="h-12 w-12" />
              </div>
              <p className="text-3xl font-extrabold tracking-tight text-celc-dark">CELC</p>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-celc-muted mt-1">
                Chemical Engineering Learning Center
              </p>
              <div className="mt-5 flex items-center gap-2">
                <span className="h-6 w-6 rounded-full bg-[#9E1B1B] border border-black/10" title="#9E1B1B" />
                <span className="h-6 w-6 rounded-full bg-[#F59E0B] border border-black/10" title="#F59E0B" />
                <span className="h-6 w-6 rounded-full bg-[#18181B] border border-black/10" title="#18181B" />
                <span className="h-6 w-6 rounded-full bg-[#F9F9FB] border border-zinc-300" title="#F9F9FB" />
              </div>
            </div>

            <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {about.logoMeaning.map((m) => (
                <div
                  key={m.element}
                  className="rounded-2xl border border-celc-border bg-zinc-50/70 p-4 space-y-1.5"
                >
                  <p className="text-sm font-bold text-celc-dark">{m.element}</p>
                  <p className="text-xs text-celc-muted leading-relaxed">{m.meaning}</p>
                </div>
              ))}
            </div>
          </Card>
        </section>

        {/* Teaching Documentation Gallery */}
        <section className="space-y-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-celc-primary mb-1">
              Dokumentasi Mengajar
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-celc-dark">
              Galeri Kelas Online & Offline
            </h2>
          </div>
          <GalleryShowcase items={serializedGallery} />
        </section>

        {/* CTA to Curriculum SIX ITB style */}
        <Card className="p-8 sm:p-10 bg-celc-primary-light/50 border-red-200 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <Badge variant="offline">
              <BookOpen className="h-3.5 w-3.5" />
              Kurikulum Terstruktur
            </Badge>
            <h2 className="text-2xl font-extrabold text-celc-dark">
              Jelajahi Mata Kuliah, Silabus, CPMK & Referensi per Semester
            </h2>
            <p className="text-sm text-zinc-700">
              Mengadopsi struktur sistematis ala <strong>SIX ITB Kurikulum</strong> — klik mata
              kuliah untuk langsung membaca silabus, CPMK, buku referensi, e-book, dan video CELC.
            </p>
          </div>
          <Button size="lg" asChild className="shrink-0">
            <Link href="/curriculum">
              Buka Kurikulum <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </Card>
      </div>
    </PublicShell>
  );
}
