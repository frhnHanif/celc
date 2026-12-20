"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { deleteUploadedImage } from "@/lib/storage";
import type { AdminResult } from "@/actions/admin-videos";

const testimonialSchema = z.object({
  studentName: z.string().trim().min(2, "Nama mahasiswa wajib diisi.").max(120),
  university: z.string().trim().min(2, "Asal kampus/angkatan wajib diisi.").max(140),
  programType: z.string().trim().min(2).max(60),
  highlightResult: z.string().trim().max(80).optional(),
  quote: z.string().trim().min(10, "Isi testimoni minimal 10 karakter."),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  screenshotUrl: z.string().trim().optional(),
  order: z.coerce.number().int().min(0).default(0),
  isFeatured: z.boolean(),
  isPublished: z.boolean(),
});

export async function createTestimonialAction(formData: FormData): Promise<AdminResult> {
  await requireAdmin();
  const parsed = testimonialSchema.safeParse({
    studentName: formData.get("studentName"),
    university: formData.get("university"),
    programType: formData.get("programType") || "Video Member",
    highlightResult: formData.get("highlightResult") || undefined,
    quote: formData.get("quote"),
    rating: formData.get("rating") || 5,
    screenshotUrl: formData.get("screenshotUrl") || undefined,
    order: formData.get("order") || 0,
    isFeatured: formData.get("isFeatured") === "true",
    isPublished: formData.get("isPublished") === "true",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Data tidak valid." };

  await prisma.testimonial.create({
    data: {
      ...parsed.data,
      highlightResult: parsed.data.highlightResult || null,
      screenshotUrl: parsed.data.screenshotUrl || null,
    },
  });

  revalidatePath("/admin/testimonials");
  revalidatePath("/testimonials");
  revalidatePath("/");
  return { success: "Testimoni berhasil ditambahkan." };
}

export async function updateTestimonialAction(id: string, formData: FormData): Promise<AdminResult> {
  await requireAdmin();
  const parsed = testimonialSchema.safeParse({
    studentName: formData.get("studentName"),
    university: formData.get("university"),
    programType: formData.get("programType") || "Video Member",
    highlightResult: formData.get("highlightResult") || undefined,
    quote: formData.get("quote"),
    rating: formData.get("rating") || 5,
    screenshotUrl: formData.get("screenshotUrl") || undefined,
    order: formData.get("order") || 0,
    isFeatured: formData.get("isFeatured") === "true",
    isPublished: formData.get("isPublished") === "true",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Data tidak valid." };

  const previous = await prisma.testimonial.findUnique({
    where: { id },
    select: { screenshotUrl: true, avatarUrl: true },
  });
  if (!previous) return { error: "Testimoni tidak ditemukan." };

  const nextScreenshotUrl = parsed.data.screenshotUrl || null;

  await prisma.testimonial.update({
    where: { id },
    data: {
      ...parsed.data,
      highlightResult: parsed.data.highlightResult || null,
      screenshotUrl: nextScreenshotUrl,
    },
  });

  if (previous.screenshotUrl && previous.screenshotUrl !== nextScreenshotUrl) {
    await deleteUploadedImage(previous.screenshotUrl);
  }

  revalidatePath("/admin/testimonials");
  revalidatePath("/testimonials");
  revalidatePath("/");
  return { success: "Testimoni berhasil diperbarui." };
}

export async function deleteTestimonialAction(id: string): Promise<AdminResult> {
  await requireAdmin();
  const previous = await prisma.testimonial.findUnique({
    where: { id },
    select: { screenshotUrl: true, avatarUrl: true },
  });
  await prisma.testimonial.delete({ where: { id } });
  if (previous?.screenshotUrl) {
    await deleteUploadedImage(previous.screenshotUrl);
  }
  if (previous?.avatarUrl) {
    await deleteUploadedImage(previous.avatarUrl);
  }
  revalidatePath("/admin/testimonials");
  revalidatePath("/testimonials");
  revalidatePath("/");
  return { success: "Testimoni berhasil dihapus." };
}
