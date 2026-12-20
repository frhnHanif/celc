import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { CurriculumManager } from "@/components/admin/curriculum-manager";

export const metadata: Metadata = { title: "Kelola Kurikulum & Silabus" };
export const dynamic = "force-dynamic";

export default async function AdminCurriculumPage() {
  await requireAdmin();

  const [courses, categories] = await Promise.all([
    prisma.course.findMany({
      orderBy: [{ isElective: "asc" }, { semester: "asc" }, { order: "asc" }, { code: "asc" }],
      include: { category: { select: { name: true } } },
    }),
    prisma.category.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  return <CurriculumManager courses={courses} categories={categories} />;
}
