"use server";

import { revalidatePath } from "next/cache";
import { ExamPeriod } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { slugify } from "@/lib/utils";
import type { AdminResult } from "@/actions/admin-videos";

const classSchema = z.object({
  title: z.string().trim().min(3, "Judul kelas minimal 3 karakter.").max(160),
  slug: z.string().trim().optional(),
  examPeriod: z.nativeEnum(ExamPeriod).default(ExamPeriod.uts),
  description: z.string().trim().min(10, "Deskripsi kelas minimal 10 karakter."),
  syllabus: z.string().trim().max(4000).optional(),
  price: z.coerce.number().int().min(1000, "Harga minimal Rp 1.000."),
  scheduleDate: z.string().min(1, "Jadwal wajib diisi."),
  location: z.string().trim().min(3, "Lokasi wajib diisi.").max(200),
  minQuota: z.coerce.number().int().min(1, "Kuota minimum minimal 1 peserta.").max(500),
  quota: z.coerce.number().int().min(1, "Kuota maksimal minimal 1 peserta.").max(500),
  waGroupLink: z.string().trim().url("Link Grup WhatsApp harus URL valid."),
  contactEmail: z.string().trim().email("Format email CP tidak valid.").optional().or(z.literal("")),
  contactWa: z.string().trim().max(25).optional(),
  isActive: z.boolean(),
});

function parseClassForm(formData: FormData) {
  return classSchema.safeParse({
    title: formData.get("title"),
    slug: formData.get("slug") || undefined,
    examPeriod: formData.get("examPeriod") || "uts",
    description: formData.get("description"),
    syllabus: formData.get("syllabus") || undefined,
    price: formData.get("price"),
    scheduleDate: formData.get("scheduleDate"),
    location: formData.get("location"),
    minQuota: formData.get("minQuota") || 10,
    quota: formData.get("quota"),
    waGroupLink: formData.get("waGroupLink"),
    contactEmail: formData.get("contactEmail") || "",
    contactWa: formData.get("contactWa") || undefined,
    isActive: formData.get("isActive") === "true",
  });
}

export async function createOfflineClassAction(formData: FormData): Promise<AdminResult> {
  await requireAdmin();

  const parsed = parseClassForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data kelas tidak valid." };
  }

  if (parsed.data.minQuota > parsed.data.quota) {
    return { error: "Kuota minimum tidak boleh melebihi kuota maksimal." };
  }

  const slug = slugify(parsed.data.slug || parsed.data.title);
  const exists = await prisma.offlineClass.findUnique({ where: { slug } });
  if (exists) {
    return { error: "Slug kelas sudah digunakan." };
  }

  const dateObj = new Date(parsed.data.scheduleDate);
  if (Number.isNaN(dateObj.getTime())) {
    return { error: "Format tanggal jadwal tidak valid." };
  }

  await prisma.offlineClass.create({
    data: {
      title: parsed.data.title,
      slug,
      examPeriod: parsed.data.examPeriod,
      description: parsed.data.description,
      syllabus: parsed.data.syllabus || null,
      price: parsed.data.price,
      scheduleDate: dateObj,
      location: parsed.data.location,
      minQuota: parsed.data.minQuota,
      quota: parsed.data.quota,
      waGroupLink: parsed.data.waGroupLink,
      contactEmail: parsed.data.contactEmail || null,
      contactWa: parsed.data.contactWa || null,
      isActive: parsed.data.isActive,
    },
  });

  revalidatePath("/admin/classes");
  revalidatePath("/classes");
  revalidatePath("/");
  return { success: "Kelas offline berhasil dibuat." };
}

export async function updateOfflineClassAction(
  id: string,
  formData: FormData
): Promise<AdminResult> {
  await requireAdmin();

  const parsed = parseClassForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data kelas tidak valid." };
  }

  if (parsed.data.minQuota > parsed.data.quota) {
    return { error: "Kuota minimum tidak boleh melebihi kuota maksimal." };
  }

  const slug = slugify(parsed.data.slug || parsed.data.title);
  const exists = await prisma.offlineClass.findFirst({
    where: { slug, NOT: { id } },
  });
  if (exists) {
    return { error: "Slug kelas sudah digunakan kelas lain." };
  }

  const dateObj = new Date(parsed.data.scheduleDate);
  if (Number.isNaN(dateObj.getTime())) {
    return { error: "Format tanggal jadwal tidak valid." };
  }

  await prisma.offlineClass.update({
    where: { id },
    data: {
      title: parsed.data.title,
      slug,
      examPeriod: parsed.data.examPeriod,
      description: parsed.data.description,
      syllabus: parsed.data.syllabus || null,
      price: parsed.data.price,
      scheduleDate: dateObj,
      location: parsed.data.location,
      minQuota: parsed.data.minQuota,
      quota: parsed.data.quota,
      waGroupLink: parsed.data.waGroupLink,
      contactEmail: parsed.data.contactEmail || null,
      contactWa: parsed.data.contactWa || null,
      isActive: parsed.data.isActive,
    },
  });

  revalidatePath("/admin/classes");
  revalidatePath("/classes");
  revalidatePath(`/classes/${slug}`);
  revalidatePath("/");
  return { success: "Kelas offline berhasil diperbarui." };
}

export async function deleteOfflineClassAction(id: string): Promise<AdminResult> {
  await requireAdmin();
  await prisma.offlineClass.delete({ where: { id } });
  revalidatePath("/admin/classes");
  revalidatePath("/classes");
  revalidatePath("/");
  return { success: "Kelas offline berhasil dihapus." };
}
