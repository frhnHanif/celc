import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { GalleryManager } from "@/components/admin/gallery-manager";

export const metadata: Metadata = { title: "Kelola Galeri Dokumentasi" };
export const dynamic = "force-dynamic";

export default async function AdminGalleryPage() {
  await requireAdmin();
  const items = await prisma.galleryItem.findMany({
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
  });
  const serialized = items.map((i) => ({
    ...i,
    takenAt: i.takenAt ? i.takenAt.toISOString() : null,
  }));
  return <GalleryManager items={serialized} />;
}
