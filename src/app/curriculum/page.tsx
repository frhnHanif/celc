import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { PublicShell } from "@/components/layout/public-shell";
import { CurriculumExplorer } from "@/components/curriculum/curriculum-explorer";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Kurikulum & Silabus Teknik Kimia",
  description:
    "Struktur mata kuliah sistematis Semester 1–8 dan Pilihan lengkap dengan silabus, CPMK, referensi, e-book, dan video CELC.",
};

export const dynamic = "force-dynamic";

export default async function CurriculumPage() {
  const courses = await prisma.course.findMany({
    where: { isActive: true },
    orderBy: [{ isElective: "asc" }, { semester: "asc" }, { order: "asc" }, { code: "asc" }],
    include: {
      category: {
        select: {
          name: true,
          slug: true,
          _count: { select: { videos: true } },
        },
      },
    },
  });

  return (
    <PublicShell>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 space-y-8">
        <div>
          <Badge variant="offline" className="mb-3">
            Kurikulum & Silabus · Terinspirasi SIX ITB
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-celc-dark">
            Peta Mata Kuliah, Silabus, CPMK & Referensi
          </h1>
          <p className="mt-2.5 max-w-3xl text-base text-celc-muted">
            Klik setiap mata kuliah untuk membuka rincian silabus runtut, Capaian Pembelajaran Mata
            Kuliah (CPMK), buku referensi utama, e-book, serta tautan langsung ke playlist video
            CELC.
          </p>
        </div>

        <CurriculumExplorer courses={courses} />
      </div>
    </PublicShell>
  );
}
