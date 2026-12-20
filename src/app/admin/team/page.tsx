import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { TeamManager } from "@/components/admin/team-manager";

export const metadata: Metadata = { title: "Kelola Tim & Pengajar" };
export const dynamic = "force-dynamic";

export default async function AdminTeamPage() {
  await requireAdmin();
  const members = await prisma.teamMember.findMany({
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
  });
  return <TeamManager members={members} />;
}
