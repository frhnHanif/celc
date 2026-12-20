"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { slugify } from "@/lib/utils";
import type { AdminResult } from "@/actions/admin-videos";

const courseSchema = z.object({
  code: z.string().trim().min(2, "Kode MK wajib diisi.").max(20),
  name: z.string().trim().min(3, "Nama MK minimal 3 karakter.").max(160),
  semester: z.coerce.number().int().min(0).max(8),
  credits: z.coerce.number().int().min(1).max(12),
  isElective: z.boolean(),
  summary: z.string().trim().min(10, "Ringkasan MK minimal 10 karakter."),
  syllabus: z.string().trim().min(10, "Silabus minimal 10 karakter."),
  cpmk: z.string().trim().min(5, "CPMK wajib diisi."),
  references: z.string().trim().min(5, "Referensi wajib diisi."),
  ebooks: z.string().trim().optional(),
  categoryId: z.string().optional(),
  order: z.coerce.number().int().min(0).default(0),
  isActive: z.boolean(),
});

function parseCourse(formData: FormData) {
  return courseSchema.safeParse({
    code: String(formData.get("code") ?? "").toUpperCase(),
    name: formData.get("name"),
    semester: formData.get("semester") || 1,
    credits: formData.get("credits") || 3,
    isElective: formData.get("isElective") === "true",
    summary: formData.get("summary"),
    syllabus: formData.get("syllabus"),
    cpmk: formData.get("cpmk"),
    references: formData.get("references"),
    ebooks: formData.get("ebooks") || undefined,
    categoryId: formData.get("categoryId") || undefined,
    order: formData.get("order") || 0,
    isActive: formData.get("isActive") === "true",
  });
}

export async function createCourseAction(formData: FormData): Promise<AdminResult> {
  await requireAdmin();
  const parsed = parseCourse(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data mata kuliah tidak valid." };
  }

  const slug = slugify(`${parsed.data.code}-${parsed.data.name}`);
  const dup = await prisma.course.findFirst({
    where: { OR: [{ code: parsed.data.code }, { slug }] },
  });
  if (dup) return { error: "Kode atau slug mata kuliah sudah terdaftar." };

  await prisma.course.create({
    data: {
      ...parsed.data,
      slug,
      semester: parsed.data.isElective ? 0 : Math.max(1, parsed.data.semester),
      ebooks: parsed.data.ebooks || null,
      categoryId: parsed.data.categoryId || null,
    },
  });

  revalidatePath("/admin/curriculum");
  revalidatePath("/curriculum");
  revalidatePath("/");
  return { success: "Mata kuliah berhasil ditambahkan." };
}

export async function updateCourseAction(id: string, formData: FormData): Promise<AdminResult> {
  await requireAdmin();
  const parsed = parseCourse(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data mata kuliah tidak valid." };
  }

  const slug = slugify(`${parsed.data.code}-${parsed.data.name}`);
  const dup = await prisma.course.findFirst({
    where: { OR: [{ code: parsed.data.code }, { slug }], NOT: { id } },
  });
  if (dup) return { error: "Kode atau slug sudah digunakan mata kuliah lain." };

  await prisma.course.update({
    where: { id },
    data: {
      ...parsed.data,
      slug,
      semester: parsed.data.isElective ? 0 : Math.max(1, parsed.data.semester),
      ebooks: parsed.data.ebooks || null,
      categoryId: parsed.data.categoryId || null,
    },
  });

  revalidatePath("/admin/curriculum");
  revalidatePath("/curriculum");
  return { success: "Mata kuliah berhasil diperbarui." };
}

export async function deleteCourseAction(id: string): Promise<AdminResult> {
  await requireAdmin();
  await prisma.course.delete({ where: { id } });
  revalidatePath("/admin/curriculum");
  revalidatePath("/curriculum");
  revalidatePath("/");
  return { success: "Mata kuliah berhasil dihapus." };
}
