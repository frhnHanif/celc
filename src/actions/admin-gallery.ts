"use server";

import { revalidatePath } from "next/cache";
import { GalleryMode } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { deleteUploadedImage } from "@/lib/storage";
import type { AdminResult } from "@/actions/admin-videos";

const gallerySchema = z.object({
  title: z.string().trim().min(2, "Judul wajib diisi.").max(140),
  caption: z.string().trim().max(300).optional(),
  imageUrl: z.string().trim().min(3, "Foto dokumentasi wajib diisi."),
  mode: z.nativeEnum(GalleryMode),
  takenAt: z.string().optional(),
  order: z.coerce.number().int().min(0).default(0),
  isVisible: z.boolean(),
});

export async function createGalleryItemAction(formData: FormData): Promise<AdminResult> {
  await requireAdmin();
  const parsed = gallerySchema.safeParse({
    title: formData.get("title"),
    caption: formData.get("caption") || undefined,
    imageUrl: formData.get("imageUrl"),
    mode: formData.get("mode") || "offline",
    takenAt: formData.get("takenAt") || undefined,
    order: formData.get("order") || 0,
    isVisible: formData.get("isVisible") === "true",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Data tidak valid." };

  const takenDate = parsed.data.takenAt ? new Date(parsed.data.takenAt) : null;
  await prisma.galleryItem.create({
    data: {
      title: parsed.data.title,
      caption: parsed.data.caption || null,
      imageUrl: parsed.data.imageUrl,
      mode: parsed.data.mode,
      takenAt: takenDate && !Number.isNaN(takenDate.getTime()) ? takenDate : null,
      order: parsed.data.order,
      isVisible: parsed.data.isVisible,
    },
  });

  revalidatePath("/admin/gallery");
  revalidatePath("/about");
  return { success: "Foto dokumentasi berhasil ditambahkan." };
}

export async function deleteGalleryItemAction(id: string): Promise<AdminResult> {
  await requireAdmin();
  const previous = await prisma.galleryItem.findUnique({
    where: { id },
    select: { imageUrl: true },
  });
  await prisma.galleryItem.delete({ where: { id } });
  if (previous?.imageUrl) {
    await deleteUploadedImage(previous.imageUrl);
  }
  revalidatePath("/admin/gallery");
  revalidatePath("/about");
  return { success: "Foto dokumentasi berhasil dihapus." };
}
