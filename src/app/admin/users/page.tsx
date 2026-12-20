import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requireSuperadmin } from "@/lib/auth-helpers";
import { UsersManager } from "@/components/admin/users-manager";

export const metadata: Metadata = { title: "Manajemen User" };
export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const superadmin = await requireSuperadmin();

  const users = await prisma.user.findMany({
    orderBy: [{ createdAt: "desc" }],
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      avatarUrl: true,
      membershipExpiresAt: true,
      createdAt: true,
      _count: {
        select: {
          transactions: true,
          classRegistrations: true,
        },
      },
    },
  });

  const serialized = users.map((u) => ({
    ...u,
    membershipExpiresAt: u.membershipExpiresAt ? u.membershipExpiresAt.toISOString() : null,
    createdAt: u.createdAt.toISOString(),
  }));

  return <UsersManager users={serialized} currentUserId={superadmin.id} />;
}
