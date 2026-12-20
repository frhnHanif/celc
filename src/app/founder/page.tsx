import type { Metadata } from "next";
import Link from "next/link";
import { Award, BookOpen, ExternalLink, FlaskConical, GraduationCap, ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSiteSettings } from "@/lib/settings";
import { PublicShell } from "@/components/layout/public-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SmartImage } from "@/components/ui/smart-image";

export const metadata: Metadata = {
  title: "Profil Founder",
  description: "Profil pendidikan, milestone, pengalaman mengajar, dan riset Teknologi Membran Founder CELC.",
};

export const dynamic = "force-dynamic";

export default async function FounderPage() {
  const [settings, publications] = await Promise.all([
    getSiteSettings(),
    prisma.publication.findMany({
      orderBy: [{ year: "desc" }, { order: "asc" }],
    }),
  ]);

  const founder = settings.founderProfile;

  return (
    <PublicShell>
      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-8 space-y-12">
        {/* Hero Profile */}
        <Card className="overflow-hidden p-6 sm:p-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
            <div className="md:col-span-1">
              <div className="relative aspect-square overflow-hidden rounded-3xl border border-celc-border bg-celc-primary-light shadow-sm">
                <SmartImage
                  src={founder.photoUrl || "/images/team-founder.svg"}
                  alt={founder.name}
                  fill
                  preload
                  fetchPriority="high"
                  sizes="(max-width: 768px) 100vw, 320px"
                  className="object-cover"
                />
              </div>
            </div>
            <div className="md:col-span-2 space-y-4">
              <Badge variant="dark">
                <Award className="h-3.5 w-3.5" />
                Educational Profile · Founder CELC
              </Badge>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-celc-dark">
                {founder.name}
              </h1>
              <p className="text-base font-semibold text-celc-primary">{founder.title}</p>
              <p className="text-sm sm:text-base italic text-zinc-700 border-l-4 border-celc-accent pl-4">
                “{founder.tagline}”
              </p>
              <p className="text-xs font-semibold text-celc-muted">
                Bidang Keahlian: <span className="text-celc-dark">{founder.expertise}</span>
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <Button size="sm" asChild>
                  <Link href="/blog?tab=scopus">
                    <BookOpen className="h-4 w-4" />
                    Publikasi Scopus ({publications.length})
                  </Link>
                </Button>
                <Button variant="outline" size="sm" asChild>
                  <Link href="/team">
                    Lihat Tim Pengajar <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>

          <div className="mt-8 border-t border-celc-border pt-6 text-sm sm:text-base text-zinc-700 leading-relaxed whitespace-pre-line">
            {founder.bio}
          </div>
        </Card>

        {/* Timeline Milestone */}
        <section className="space-y-6">
          <h2 className="text-2xl font-extrabold tracking-tight text-celc-dark">
            Milestone & Perjalanan Akademik
          </h2>
          <div className="relative space-y-5 border-l-2 border-celc-primary/25 pl-6 ml-2">
            {founder.milestones.map((m) => (
              <div key={`${m.year}-${m.title}`} className="relative">
                <span className="absolute -left-[33px] top-1.5 h-4 w-4 rounded-full border-2 border-white bg-celc-primary shadow-sm" />
                <Card className="p-5">
                  <Badge variant="offline" className="mb-2 font-mono">
                    {m.year}
                  </Badge>
                  <h3 className="text-lg font-bold text-celc-dark">{m.title}</h3>
                  <p className="mt-1 text-sm text-celc-muted leading-relaxed">{m.detail}</p>
                </Card>
              </div>
            ))}
          </div>
        </section>

        {/* Teaching & Research */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Card className="p-6 space-y-4">
            <h2 className="inline-flex items-center gap-2 text-lg font-bold text-celc-dark">
              <GraduationCap className="h-5 w-5 text-celc-primary" />
              Pengalaman Mengajar
            </h2>
            <ul className="space-y-2.5 text-sm text-zinc-700">
              {founder.teachingExperience.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-2 w-2 rounded-full bg-celc-primary shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="p-6 space-y-4">
            <h2 className="inline-flex items-center gap-2 text-lg font-bold text-celc-dark">
              <FlaskConical className="h-5 w-5 text-celc-primary" />
              Fokus Riset Utama
            </h2>
            <ul className="space-y-2.5 text-sm text-zinc-700">
              {founder.researchFocus.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-2 w-2 rounded-full bg-celc-accent shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        {/* Scopus Publications */}
        {publications.length > 0 && (
          <section className="space-y-5">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-2xl font-extrabold tracking-tight text-celc-dark">
                Publikasi Internasional (Scopus-Indexed)
              </h2>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/blog?tab=scopus">Lihat Semua →</Link>
              </Button>
            </div>
            <div className="space-y-4">
              {publications.slice(0, 5).map((pub) => (
                <Card key={pub.id} className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap gap-2">
                      {pub.quartile && <Badge variant="dark">Scopus {pub.quartile}</Badge>}
                      <Badge variant="neutral">{pub.year}</Badge>
                    </div>
                    <h3 className="font-bold text-celc-dark leading-snug">{pub.title}</h3>
                    <p className="text-xs text-celc-muted">
                      {pub.authors} · <em className="text-celc-primary">{pub.journal}</em>
                    </p>
                  </div>
                  {pub.externalUrl && (
                    <Button variant="outline" size="sm" asChild className="shrink-0">
                      <a href={pub.externalUrl} target="_blank" rel="noreferrer">
                        Jurnal <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </Button>
                  )}
                </Card>
              ))}
            </div>
          </section>
        )}
      </div>
    </PublicShell>
  );
}
