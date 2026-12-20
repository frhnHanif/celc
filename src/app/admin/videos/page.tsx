import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { VideosManager } from "@/components/admin/videos-manager";

export const metadata: Metadata = { title: "Kelola Video & Kategori" };
export const dynamic = "force-dynamic";

export default async function AdminVideosPage() {
  await requireAdmin();

  const [categories, videos] = await Promise.all([
    prisma.category.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { videos: true } } },
    }),
    prisma.video.findMany({
      orderBy: [{ category: { name: "asc" } }, { order: "asc" }],
      include: { category: { select: { id: true, name: true, slug: true } } },
    }),
  ]);

  return <VideosManager categories={categories} videos={videos} />;
}
