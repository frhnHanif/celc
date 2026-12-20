import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Award, GraduationCap, Sparkles } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PublicShell } from "@/components/layout/public-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SmartImage } from "@/components/ui/smart-image";

export const metadata: Metadata = {
  title: "Tim & Pengajar",
  description: "Founder, Instructor, dan Team Creator di balik Chemical Engineering Learning Center (CELC).",
};

export const dynamic = "force-dynamic";

export default async function TeamPage() {
  const members = await prisma.teamMember.findMany({
    where: { isVisible: true },
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
  });

  const founders = members.filter((m) => m.division === "founder");
  const instructors = members.filter((m) => m.division === "instructor");
  const creators = members.filter((m) => m.division === "creator");

  return (
    <PublicShell>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 space-y-14">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-widest text-celc-primary mb-2">
            Team & Instructors
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-celc-dark">
            Tim Pengajar & Kreator CELC
          </h1>
          <p className="mt-3 text-base text-celc-muted">
            Bertemu dengan Founder, para Instructor berpengalaman, dan Team Creator yang merancang
            pengalaman belajar Teknik Kimia terbaik.
          </p>
        </div>

        {/* Founder Highlight */}
        {founders.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xl font-extrabold text-celc-dark flex items-center gap-2">
              <Award className="h-5 w-5 text-celc-primary" />
              Founder
            </h2>
            {founders.map((f) => (
              <Card key={f.id} className="overflow-hidden p-6 sm:p-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
                  <div className="relative aspect-square max-w-[260px] mx-auto md:mx-0 w-full overflow-hidden rounded-3xl border border-celc-border bg-celc-primary-light">
                    <SmartImage
                      src={f.photoUrl || "/images/team-founder.svg"}
                      alt={f.name}
                      fill
                      sizes="260px"
                      className="object-cover"
                    />
                  </div>
                  <div className="md:col-span-2 space-y-3">
                    <Badge variant="dark">Founder</Badge>
                    <h3 className="text-2xl sm:text-3xl font-extrabold text-celc-dark">
                      {f.name}
                    </h3>
                    <p className="text-sm font-semibold text-celc-primary">{f.roleTitle}</p>
                    {f.expertise && (
                      <p className="text-xs font-medium text-celc-muted">
                        Fokus: <span className="text-celc-dark">{f.expertise}</span>
                      </p>
                    )}
                    <p className="text-sm sm:text-base text-zinc-700 leading-relaxed">{f.bio}</p>
                    <div className="pt-2">
                      <Button size="sm" asChild>
                        <Link href="/founder">
                          Lihat Profil & Publikasi Founder <ArrowRight className="h-4 w-4" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </section>
        )}

        {/* Instructors */}
        {instructors.length > 0 && (
          <section className="space-y-5">
            <h2 className="text-xl font-extrabold text-celc-dark flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-celc-primary" />
              Instructors & Tutors
            </h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {instructors.map((inst) => (
                <Card key={inst.id} className="overflow-hidden p-6">
                  <div className="flex flex-col sm:flex-row gap-5 items-start">
                    <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-2xl border border-celc-border bg-zinc-100">
                      <SmartImage
                        src={inst.photoUrl || "/images/team-nadia.svg"}
                        alt={inst.name}
                        fill
                        sizes="112px"
                        className="object-cover"
                      />
                    </div>
                    <div className="space-y-2">
                      <Badge variant="offline">Instructor</Badge>
                      <h3 className="text-lg font-bold text-celc-dark">{inst.name}</h3>
                      <p className="text-xs font-semibold text-celc-primary">{inst.roleTitle}</p>
                      {inst.expertise && (
                        <p className="text-xs text-celc-muted">
                          Keahlian: <strong className="text-zinc-700">{inst.expertise}</strong>
                        </p>
                      )}
                      <p className="text-sm text-zinc-600 leading-relaxed">{inst.bio}</p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </section>
        )}

        {/* Team Creator (Nurul & Creators — photo + explanation side by side) */}
        {creators.length > 0 && (
          <section className="space-y-5">
            <h2 className="text-xl font-extrabold text-celc-dark flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-celc-accent" />
              Team Creator
            </h2>
            <div className="space-y-6">
              {creators.map((creator) => (
                <Card
                  key={creator.id}
                  className="overflow-hidden p-6 sm:p-8 border-amber-200 bg-celc-accent-light/20"
                >
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                    <div className="relative aspect-square max-w-[240px] mx-auto md:mx-0 w-full overflow-hidden rounded-2xl border border-amber-200 bg-white">
                      <SmartImage
                        src={creator.photoUrl || "/images/team-nurul.svg"}
                        alt={creator.name}
                        fill
                        sizes="240px"
                        className="object-cover"
                      />
                    </div>
                    <div className="md:col-span-2 space-y-3">
                      <Badge variant="paid">Team Creator</Badge>
                      <h3 className="text-2xl font-extrabold text-celc-dark">{creator.name}</h3>
                      <p className="text-sm font-semibold text-celc-primary">{creator.roleTitle}</p>
                      {creator.expertise && (
                        <p className="text-xs font-medium text-celc-muted">
                          Peran: <span className="text-celc-dark">{creator.expertise}</span>
                        </p>
                      )}
                      <p className="text-sm sm:text-base text-zinc-700 leading-relaxed">
                        {creator.bio}
                      </p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </section>
        )}
      </div>
    </PublicShell>
  );
}
