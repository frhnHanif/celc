"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { extractYoutubeId, slugify } from "@/lib/utils";

const categorySchema = z.object({
  name: z.string().trim().min(2, "Nama kategori minimal 2 karakter.").max(80),
  slug: z.string().trim().optional(),
  description: z.string().trim().max(300).optional(),
});

const videoSchema = z.object({
  title: z.string().trim().min(3, "Judul video minimal 3 karakter.").max(160),
  slug: z.string().trim().optional(),
  description: z.string().trim().max(2000).optional(),
  youtubeInput: z.string().trim().min(5, "Link atau ID YouTube wajib diisi."),
  categoryId: z.string().uuid("Kategori wajib dipilih."),
  isPaid: z.boolean(),
  order: z.coerce.number().int().min(0).default(0),
});

export interface AdminResult {
  error?: string;
  success?: string;
}

export async function createCategoryAction(formData: FormData): Promise<AdminResult> {
  await requireAdmin();

  const parsed = categorySchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug") || undefined,
    description: formData.get("description") || undefined,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data kategori tidak valid." };
  }

  const slug = slugify(parsed.data.slug || parsed.data.name);
  if (!slug) return { error: "Slug kategori tidak valid." };

  const exists = await prisma.category.findFirst({
    where: { OR: [{ slug }, { name: parsed.data.name }] },
  });
  if (exists) {
    return { error: "Nama atau slug kategori sudah digunakan." };
  }

  await prisma.category.create({
    data: {
      name: parsed.data.name,
      slug,
      description: parsed.data.description || null,
    },
  });

  revalidatePath("/admin/videos");
  revalidatePath("/videos");
  return { success: "Kategori berhasil ditambahkan." };
}

export async function deleteCategoryAction(id: string): Promise<AdminResult> {
  await requireAdmin();

  const count = await prisma.video.count({ where: { categoryId: id } });
  if (count > 0) {
    return {
      error: `Tidak dapat menghapus kategori yang masih memiliki ${count} video. Pindahkan atau hapus video terlebih dahulu.`,
    };
  }

  await prisma.category.delete({ where: { id } });
  revalidatePath("/admin/videos");
  revalidatePath("/videos");
  return { success: "Kategori berhasil dihapus." };
}

export async function createVideoAction(formData: FormData): Promise<AdminResult> {
  await requireAdmin();

  const parsed = videoSchema.safeParse({
    title: formData.get("title"),
    slug: formData.get("slug") || undefined,
    description: formData.get("description") || undefined,
    youtubeInput: formData.get("youtubeId"),
    categoryId: formData.get("categoryId"),
    isPaid: formData.get("isPaid") === "true",
    order: formData.get("order") || 0,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data video tidak valid." };
  }

  const youtubeId = extractYoutubeId(parsed.data.youtubeInput);
  if (!youtubeId) {
    return {
      error: "Format URL atau ID YouTube tidak valid. Masukkan 11 karakter Video ID atau link YouTube.",
    };
  }

  const slug = slugify(parsed.data.slug || parsed.data.title);
  if (!slug) return { error: "Slug video tidak valid." };

  const exists = await prisma.video.findUnique({ where: { slug } });
  if (exists) {
    return { error: "Slug video sudah digunakan. Gunakan judul atau slug lain." };
  }

  await prisma.video.create({
    data: {
      title: parsed.data.title,
      slug,
      description: parsed.data.description || null,
      youtubeId,
      categoryId: parsed.data.categoryId,
      isPaid: parsed.data.isPaid,
      order: parsed.data.order,
    },
  });

  revalidatePath("/admin/videos");
  revalidatePath("/videos");
  revalidatePath("/");
  return { success: "Video berhasil ditambahkan." };
}

export async function updateVideoAction(id: string, formData: FormData): Promise<AdminResult> {
  await requireAdmin();

  const parsed = videoSchema.safeParse({
    title: formData.get("title"),
    slug: formData.get("slug") || undefined,
    description: formData.get("description") || undefined,
    youtubeInput: formData.get("youtubeId"),
    categoryId: formData.get("categoryId"),
    isPaid: formData.get("isPaid") === "true",
    order: formData.get("order") || 0,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data video tidak valid." };
  }

  const youtubeId = extractYoutubeId(parsed.data.youtubeInput);
  if (!youtubeId) {
    return { error: "Format URL atau ID YouTube tidak valid." };
  }

  const slug = slugify(parsed.data.slug || parsed.data.title);
  const exists = await prisma.video.findFirst({
    where: { slug, NOT: { id } },
  });
  if (exists) {
    return { error: "Slug video sudah digunakan video lain." };
  }

  await prisma.video.update({
    where: { id },
    data: {
      title: parsed.data.title,
      slug,
      description: parsed.data.description || null,
      youtubeId,
      categoryId: parsed.data.categoryId,
      isPaid: parsed.data.isPaid,
      order: parsed.data.order,
    },
  });

  revalidatePath("/admin/videos");
  revalidatePath("/videos");
  revalidatePath(`/videos/${slug}`);
  revalidatePath("/");
  return { success: "Video berhasil diperbarui." };
}

export async function deleteVideoAction(id: string): Promise<AdminResult> {
  await requireAdmin();
  await prisma.video.delete({ where: { id } });
  revalidatePath("/admin/videos");
  revalidatePath("/videos");
  revalidatePath("/");
  return { success: "Video berhasil dihapus." };
}
