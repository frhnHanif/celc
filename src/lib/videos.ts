import type { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { canAccessPaidContent } from "@/lib/auth-helpers";

export interface ViewerAccess {
  role: Role;
  membershipExpiresAt?: Date | null;
}

export interface SafeVideoDetails {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  isPaid: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
  categoryId: string;
  category: {
    id: string;
    name: string;
    slug: string;
  };
  youtubeId: string | null;
  hasAccess: boolean;
}

/**
 * Strict server-side anti-leak fetcher.
 * NEVER returns youtubeId when video.isPaid is true and the viewer is not actively paid/admin/superadmin.
 */
export async function getVideoDetails(
  slug: string,
  viewer?: ViewerAccess | null
): Promise<SafeVideoDetails | null> {
  const video = await prisma.video.findUnique({
    where: { slug },
    include: {
      category: {
        select: { id: true, name: true, slug: true },
      },
    },
  });

  if (!video) return null;

  const hasAccess =
    !video.isPaid ||
    canAccessPaidContent(viewer?.role ?? null, viewer?.membershipExpiresAt ?? null);

  return {
    id: video.id,
    title: video.title,
    slug: video.slug,
    description: video.description,
    isPaid: video.isPaid,
    order: video.order,
    createdAt: video.createdAt,
    updatedAt: video.updatedAt,
    categoryId: video.categoryId,
    category: video.category,
    youtubeId: hasAccess ? video.youtubeId : null,
    hasAccess,
  };
}

/**
 * Returns playlist metadata for a category WITHOUT selecting youtubeId at all.
 */
export async function getCategoryPlaylist(categoryId: string) {
  return prisma.video.findMany({
    where: { categoryId },
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      title: true,
      slug: true,
      isPaid: true,
      order: true,
    },
  });
}

/**
 * Returns safe catalog video cards; youtubeId is censored to null whenever locked.
 */
export async function getSafeCatalogVideos(options: {
  categorySlug?: string;
  accessFilter?: "all" | "free" | "paid";
  take?: number;
  viewer?: ViewerAccess | null;
}) {
  const where = {
    ...(options.categorySlug ? { category: { slug: options.categorySlug } } : {}),
    ...(options.accessFilter === "free" ? { isPaid: false } : {}),
    ...(options.accessFilter === "paid" ? { isPaid: true } : {}),
  };

  const rows = await prisma.video.findMany({
    where,
    take: options.take,
    orderBy: [{ category: { name: "asc" } }, { order: "asc" }, { createdAt: "desc" }],
    include: {
      category: { select: { id: true, name: true, slug: true } },
    },
  });

  return rows.map((video) => {
    const hasAccess =
      !video.isPaid ||
      canAccessPaidContent(
        options.viewer?.role ?? null,
        options.viewer?.membershipExpiresAt ?? null
      );
    return {
      id: video.id,
      title: video.title,
      slug: video.slug,
      description: video.description,
      isPaid: video.isPaid,
      order: video.order,
      category: video.category,
      // Strict anti-leak: never expose youtubeId (not even for thumbnails!) when locked
      youtubeId: hasAccess ? video.youtubeId : null,
      hasAccess,
    };
  });
}
