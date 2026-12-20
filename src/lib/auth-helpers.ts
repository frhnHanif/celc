import { redirect } from "next/navigation";
import type { Role } from "@prisma/client";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: Role;
  avatarUrl: string | null;
  bio: string | null;
  membershipExpiresAt: Date | null;
  createdAt: Date;
}

/**
 * Always reads fresh role & profile from PostgreSQL so Superadmin approvals
 * and role changes take effect immediately without requiring re-login.
 */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return null;

  return prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      avatarUrl: true,
      bio: true,
      membershipExpiresAt: true,
      createdAt: true,
    },
  });
}

export function isMembershipExpired(
  user: Pick<CurrentUser, "role" | "membershipExpiresAt">
): boolean {
  return (
    user.role === "paid" &&
    Boolean(user.membershipExpiresAt) &&
    user.membershipExpiresAt! <= new Date()
  );
}

export function canAccessPaidContent(
  role?: Role | null,
  membershipExpiresAt?: Date | null
): boolean {
  if (role === "admin" || role === "superadmin") return true;
  if (role !== "paid") return false;
  return !membershipExpiresAt || membershipExpiresAt > new Date();
}

export function isAdminRole(role?: Role | null): boolean {
  return role === "admin" || role === "superadmin";
}

export async function requireAuth(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  return user;
}

export async function requireAdmin(): Promise<CurrentUser> {
  const user = await requireAuth();
  if (!isAdminRole(user.role)) {
    redirect("/dashboard");
  }
  return user;
}

export async function requireSuperadmin(): Promise<CurrentUser> {
  const user = await requireAuth();
  if (user.role !== "superadmin") {
    redirect("/admin/overview");
  }
  return user;
}
