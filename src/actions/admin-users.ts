"use server";

import { revalidatePath } from "next/cache";
import { Role } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireSuperadmin } from "@/lib/auth-helpers";
import { ROLE_LABELS } from "@/lib/constants";
import type { AdminResult } from "@/actions/admin-videos";

const updateRoleSchema = z.object({
  userId: z.string().uuid(),
  role: z.nativeEnum(Role),
});

export async function updateUserRoleAction(
  userId: string,
  role: Role
): Promise<AdminResult> {
  const superadmin = await requireSuperadmin();

  const parsed = updateRoleSchema.safeParse({ userId, role });
  if (!parsed.success) {
    return { error: "Role tidak valid." };
  }

  if (parsed.data.userId === superadmin.id && parsed.data.role !== "superadmin") {
    return { error: "Demi keamanan, Owner tidak dapat menurunkan role dirinya sendiri." };
  }

  const target = await prisma.user.findUnique({
    where: { id: parsed.data.userId },
    select: { id: true, membershipExpiresAt: true },
  });
  if (!target) {
    return { error: "User tidak ditemukan." };
  }

  const nextExpiry =
    parsed.data.role === "paid" &&
    (!target.membershipExpiresAt || target.membershipExpiresAt < new Date())
      ? new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
      : target.membershipExpiresAt;

  await prisma.user.update({
    where: { id: target.id },
    data: {
      role: parsed.data.role,
      membershipExpiresAt: nextExpiry,
    },
  });

  revalidatePath("/admin/users");
  revalidatePath("/admin/overview");
  revalidatePath("/team");
  return { success: `Role user berhasil diubah menjadi "${ROLE_LABELS[parsed.data.role] ?? parsed.data.role}".` };
}
