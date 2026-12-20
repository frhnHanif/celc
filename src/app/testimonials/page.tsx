import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { PublicShell } from "@/components/layout/public-shell";
import { TestimonialWall } from "@/components/testimonials/testimonial-wall";

export const metadata: Metadata = {
  title: "Testimoni Mahasiswa",
  description: "Wall of Love — cerita nyata dan pencapaian belajar mahasiswa bersama CELC.",
};

export const dynamic = "force-dynamic";

export default async function TestimonialsPage() {
  const items = await prisma.testimonial.findMany({
    where: { isPublished: true },
    orderBy: [{ isFeatured: "desc" }, { order: "asc" }, { createdAt: "desc" }],
    select: {
      id: true,
      studentName: true,
      university: true,
      programType: true,
      highlightResult: true,
      quote: true,
      rating: true,
      avatarUrl: true,
      screenshotUrl: true,
    },
  });

  return (
    <PublicShell>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 space-y-10">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-widest text-celc-primary mb-2">
            Wall of Love · Student Stories
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-celc-dark">
            Apa Kata Mahasiswa yang Belajar Bersama CELC
          </h1>
          <p className="mt-3 text-base text-celc-muted">
            Kumpulan pengalaman autentik dari peserta Video Member, Kelas Offline UTS/UAS, Private
            Class, hingga pembeli buku & merchandise CELC.
          </p>
        </div>

        <TestimonialWall items={items} />
      </div>
    </PublicShell>
  );
}
