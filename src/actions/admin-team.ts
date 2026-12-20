"use server";

import { revalidatePath } from "next/cache";
import { TeamDivision } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { deleteUploadedImage } from "@/lib/storage";
import type { AdminResult } from "@/actions/admin-videos";

const teamSchema = z.object({
  name: z.string().trim().min(2, "Nama wajib diisi.").max(120),
  roleTitle: z.string().trim().min(2, "Jabatan/peran wajib diisi.").max(120),
  division: z.nativeEnum(TeamDivision),
  photoUrl: z.string().trim().optional(),
  expertise: z.string().trim().max(250).optional(),
  bio: z.string().trim().min(10, "Penjelasan/bio minimal 10 karakter."),
  order: z.coerce.number().int().min(0).default(0),
  isVisible: z.boolean(),
});

export async function createTeamMemberAction(formData: FormData): Promise<AdminResult> {
  await requireAdmin();
  const parsed = teamSchema.safeParse({
    name: formData.get("name"),
    roleTitle: formData.get("roleTitle"),
    division: formData.get("division") || "instructor",
    photoUrl: formData.get("photoUrl") || undefined,
    expertise: formData.get("expertise") || undefined,
    bio: formData.get("bio"),
    order: formData.get("order") || 0,
    isVisible: formData.get("isVisible") === "true",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Data tidak valid." };

  await prisma.teamMember.create({
    data: {
      ...parsed.data,
      photoUrl: parsed.data.photoUrl || null,
      expertise: parsed.data.expertise || null,
    },
  });

  revalidatePath("/admin/team");
  revalidatePath("/team");
  return { success: "Anggota tim berhasil ditambahkan." };
}

export async function updateTeamMemberAction(id: string, formData: FormData): Promise<AdminResult> {
  await requireAdmin();
  const parsed = teamSchema.safeParse({
    name: formData.get("name"),
    roleTitle: formData.get("roleTitle"),
    division: formData.get("division") || "instructor",
    photoUrl: formData.get("photoUrl") || undefined,
    expertise: formData.get("expertise") || undefined,
    bio: formData.get("bio"),
    order: formData.get("order") || 0,
    isVisible: formData.get("isVisible") === "true",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Data tidak valid." };

  const previous = await prisma.teamMember.findUnique({
    where: { id },
    select: { photoUrl: true },
  });
  if (!previous) return { error: "Anggota tim tidak ditemukan." };

  const nextPhotoUrl = parsed.data.photoUrl || null;

  await prisma.teamMember.update({
    where: { id },
    data: {
      ...parsed.data,
      photoUrl: nextPhotoUrl,
      expertise: parsed.data.expertise || null,
    },
  });

  if (previous.photoUrl && previous.photoUrl !== nextPhotoUrl) {
    await deleteUploadedImage(previous.photoUrl);
  }

  revalidatePath("/admin/team");
  revalidatePath("/team");
  return { success: "Anggota tim berhasil diperbarui." };
}

export async function deleteTeamMemberAction(id: string): Promise<AdminResult> {
  await requireAdmin();
  const previous = await prisma.teamMember.findUnique({
    where: { id },
    select: { photoUrl: true },
  });
  await prisma.teamMember.delete({ where: { id } });
  if (previous?.photoUrl) {
    await deleteUploadedImage(previous.photoUrl);
  }
  revalidatePath("/admin/team");
  revalidatePath("/team");
  return { success: "Anggota tim berhasil dihapus." };
}
