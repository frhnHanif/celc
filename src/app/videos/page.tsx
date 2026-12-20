import type { Metadata } from "next";
import Link from "next/link";
import { Lock, Play } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth-helpers";
import { getSafeCatalogVideos } from "@/lib/videos";
import { cn } from "@/lib/utils";
import { PublicShell } from "@/components/layout/public-shell";
import { VideoCard } from "@/components/videos/video-card";

export const metadata: Metadata = {
  title: "Materi Video",
  description: "Katalog video tutorial Teknik Kimia Free dan Paid Member CELC.",
};

export const dynamic = "force-dynamic";

export default async function VideosPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; access?: string }>;
}) {
  const { category, access } = await searchParams;
  const accessFilter = access === "free" || access === "paid" ? access : "all";

  const [user, categories] = await Promise.all([
    getCurrentUser(),
    prisma.category.findMany({
      orderBy: { name: "asc" },
      include: {
        _count: { select: { videos: true } },
      },
    }),
  ]);

  const videos = await getSafeCatalogVideos({
    categorySlug: category || undefined,
    accessFilter,
    viewer: user
      ? { role: user.role, membershipExpiresAt: user.membershipExpiresAt }
      : null,
  });

  function buildHref(nextCategory?: string, nextAccess?: string) {
    const params = new URLSearchParams();
    if (nextCategory) params.set("category", nextCategory);
    if (nextAccess && nextAccess !== "all") params.set("access", nextAccess);
    const qs = params.toString();
    return qs ? `/videos?${qs}` : "/videos";
  }

  return (
    <PublicShell>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-widest text-celc-primary mb-2">
            Video Learning Library
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-celc-dark">
            Materi Video Teknik Kimia
          </h1>
          <p className="mt-2.5 max-w-2xl text-base text-celc-muted">
            Pilih mata kuliah di bawah ini. Video bertanda{" "}
            <span className="font-semibold text-emerald-700">Free</span> dapat ditonton langsung,
            sedangkan video <span className="font-semibold text-amber-700">Paid</span> terbuka
            khusus member CELC.
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div className="mb-5 flex flex-wrap items-center gap-2">
          <Link
            href={buildHref(undefined, accessFilter)}
            className={cn(
              "rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
              !category
                ? "border-celc-primary bg-celc-primary text-white shadow-sm"
                : "border-celc-border bg-white text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50"
            )}
          >
            Semua Mata Kuliah
          </Link>
          {categories.map((cat) => {
            const active = category === cat.slug;
            return (
              <Link
                key={cat.id}
                href={buildHref(cat.slug, accessFilter)}
                className={cn(
                  "rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
                  active
                    ? "border-celc-primary bg-celc-primary text-white shadow-sm"
                    : "border-celc-border bg-white text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50"
                )}
              >
                {cat.name}{" "}
                <span className={cn("ml-1 text-xs", active ? "text-red-100" : "text-celc-muted")}>
                  ({cat._count.videos})
                </span>
              </Link>
            );
          })}
        </div>

        {/* Access Filter */}
        <div className="mb-8 flex items-center gap-2">
          <Link
            href={buildHref(category, "all")}
            className={cn(
              "rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
              accessFilter === "all"
                ? "bg-celc-dark text-white"
                : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
            )}
          >
            Semua Akses
          </Link>
          <Link
            href={buildHref(category, "free")}
            className={cn(
              "inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
              accessFilter === "free"
                ? "bg-emerald-600 text-white"
                : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
            )}
          >
            <Play className="h-3 w-3" />
            Free
          </Link>
          <Link
            href={buildHref(category, "paid")}
            className={cn(
              "inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
              accessFilter === "paid"
                ? "bg-amber-600 text-white"
                : "bg-amber-50 text-amber-800 hover:bg-amber-100"
            )}
          >
            <Lock className="h-3 w-3" />
            Paid Member
          </Link>
        </div>

        {/* Video Grid */}
        {videos.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-celc-border bg-white p-14 text-center">
            <p className="text-base font-bold text-celc-dark">Belum ada video untuk filter ini.</p>
            <p className="mt-1 text-sm text-celc-muted">
              Coba pilih mata kuliah lain atau tampilkan semua akses.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {videos.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))}
          </div>
        )}
      </div>
    </PublicShell>
  );
}
