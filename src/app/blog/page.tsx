import type { Metadata } from "next";
import Link from "next/link";
import { Calendar, FlaskConical, ArrowRight, ExternalLink, Award, BookMarked } from "lucide-react";
import type { PostCategory } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { POST_CATEGORY_LABELS } from "@/lib/constants";
import { cn, formatDate, stripMarkdown } from "@/lib/utils";
import { PublicShell } from "@/components/layout/public-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SmartImage } from "@/components/ui/smart-image";

export const metadata: Metadata = {
  title: "Artikel & Riset Scopus",
  description:
    "Scientific Knowledge Hub CELC — artikel edukasi teknik kimia, riset umum, karir, tips belajar, pengumuman, dan publikasi Scopus Teknologi Membran.",
};

export const dynamic = "force-dynamic";

const VALID_CATEGORIES = Object.keys(POST_CATEGORY_LABELS) as PostCategory[];

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; tab?: string }>;
}) {
  const { category, tab } = await searchParams;
  const isScopusTab = tab === "scopus";
  const activeCategory =
    category && VALID_CATEGORIES.includes(category as PostCategory)
      ? (category as PostCategory)
      : undefined;

  const [posts, publications] = await Promise.all([
    isScopusTab
      ? Promise.resolve([])
      : prisma.post.findMany({
          where: {
            status: "published",
            ...(activeCategory ? { category: activeCategory } : {}),
          },
          orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
          include: {
            author: { select: { name: true, role: true } },
          },
        }),
    prisma.publication.findMany({
      orderBy: [{ year: "desc" }, { order: "asc" }],
    }),
  ]);

  return (
    <PublicShell>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-widest text-celc-primary mb-2">
            Scientific Knowledge Hub
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-celc-dark">
            Artikel, Informasi & Publikasi Scopus
          </h1>
          <p className="mt-2.5 max-w-2xl text-base text-celc-muted">
            Artikel keilmuan Teknik Kimia, riset umum, dunia kerja profesional, tips belajar,
            pengumuman terbaru, serta publikasi internasional Scopus-indexed bidang Teknologi Membran.
          </p>
        </div>

        {/* Tabs */}
        <div className="mb-8 flex flex-wrap gap-2">
          <Link
            href="/blog"
            className={cn(
              "rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
              !isScopusTab && !activeCategory
                ? "border-celc-primary bg-celc-primary text-white shadow-sm"
                : "border-celc-border bg-white text-zinc-700 hover:bg-zinc-50"
            )}
          >
            Semua Artikel
          </Link>
          {VALID_CATEGORIES.map((cat) => {
            const active = !isScopusTab && activeCategory === cat;
            return (
              <Link
                key={cat}
                href={`/blog?category=${cat}`}
                className={cn(
                  "rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
                  active
                    ? "border-celc-primary bg-celc-primary text-white shadow-sm"
                    : "border-celc-border bg-white text-zinc-700 hover:bg-zinc-50"
                )}
              >
                {POST_CATEGORY_LABELS[cat]}
              </Link>
            );
          })}
          <Link
            href="/blog?tab=scopus"
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
              isScopusTab
                ? "border-celc-dark bg-celc-dark text-white shadow-sm"
                : "border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100"
            )}
          >
            <Award className="h-4 w-4" />
            Publikasi Scopus ({publications.length})
          </Link>
        </div>

        {/* Scopus Publications Tab */}
        {isScopusTab ? (
          <div className="space-y-5">
            <Card className="border-amber-200 bg-amber-50/50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-bold text-celc-dark flex items-center gap-2">
                  <BookMarked className="h-5 w-5 text-celc-primary" />
                  Kumpulan Publikasi Internasional (Scopus-Indexed) — Teknologi Membran
                </h2>
                <p className="text-xs sm:text-sm text-zinc-700 mt-1">
                  Artikel jurnal ilmiah yang telah terbit dan dapat dijadikan referensi riset maupun
                  Tugas Akhir mahasiswa Teknik Kimia.
                </p>
              </div>
              <Button variant="outline" size="sm" asChild className="shrink-0">
                <Link href="/founder">Lihat Profil Founder</Link>
              </Button>
            </Card>

            {publications.length === 0 ? (
              <Card className="p-12 text-center border-dashed">
                <p className="text-sm text-celc-muted">Belum ada publikasi Scopus yang ditambahkan.</p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 gap-5">
                {publications.map((pub) => (
                  <Card key={pub.id} className="p-6 space-y-3 hover:shadow-md transition-shadow">
                    <div className="flex flex-wrap items-center gap-2">
                      {pub.quartile && (
                        <Badge variant="dark">Scopus {pub.quartile}</Badge>
                      )}
                      <Badge variant="offline">{pub.topic}</Badge>
                      <Badge variant="neutral">{pub.year}</Badge>
                    </div>

                    <h3 className="text-lg sm:text-xl font-bold text-celc-dark leading-snug">
                      {pub.title}
                    </h3>

                    <p className="text-sm font-medium text-zinc-700">
                      {pub.authors} · <em className="text-celc-primary">{pub.journal}</em> ({pub.year})
                    </p>

                    {pub.abstract && (
                      <p className="text-sm text-celc-muted leading-relaxed">{pub.abstract}</p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-celc-border pt-4">
                      <span className="font-mono text-xs text-celc-muted">
                        {pub.doi ? `DOI: ${pub.doi}` : "Scopus Indexed Journal"}
                      </span>
                      {pub.externalUrl && (
                        <Button size="sm" variant="outline" asChild>
                          <a href={pub.externalUrl} target="_blank" rel="noreferrer">
                            Buka Jurnal <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        </Button>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        ) : posts.length === 0 ? (
          <Card className="p-14 text-center border-dashed">
            <p className="text-base font-bold text-celc-dark">
              Belum ada artikel yang dipublikasikan pada kategori ini.
            </p>
          </Card>
        ) : (
          <div className="space-y-12">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
                <Link key={post.id} href={`/blog/${post.slug}`} className="group block h-full">
                  <Card className="flex h-full flex-col overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-md hover:border-zinc-300">
                    {post.thumbnailUrl ? (
                      <div className="relative aspect-[16/9] w-full overflow-hidden bg-zinc-100">
                        <SmartImage
                          src={post.thumbnailUrl}
                          alt={post.title}
                          fill
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                          className="object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                    ) : (
                      <div className="flex aspect-[16/9] w-full items-center justify-center bg-gradient-to-br from-celc-primary-light via-white to-celc-accent-light border-b border-celc-border">
                        <FlaskConical className="h-10 w-10 text-celc-primary/40" />
                      </div>
                    )}

                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                          <Badge variant="offline" className="text-[10px]">
                            {POST_CATEGORY_LABELS[post.category] ?? "Artikel"}
                          </Badge>
                          <span className="inline-flex items-center gap-1 text-xs text-celc-muted">
                            <Calendar className="h-3.5 w-3.5 text-celc-primary" />
                            {formatDate(post.publishedAt ?? post.createdAt)}
                          </span>
                        </div>
                        <h2 className="text-lg font-bold leading-snug text-celc-dark group-hover:text-celc-primary transition-colors line-clamp-2 mb-2.5">
                          {post.title}
                        </h2>
                        <p className="text-sm text-celc-muted leading-relaxed line-clamp-3">
                          {stripMarkdown(post.content, 145)}
                        </p>
                      </div>

                      <div className="mt-5 pt-4 border-t border-celc-border flex items-center justify-between text-xs">
                        <span className="font-semibold text-celc-dark">{post.author.name}</span>
                        <span className="inline-flex items-center gap-1 font-semibold text-celc-primary">
                          Baca <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>

            {/* Teaser to Scopus Publications when viewing all articles */}
            {!activeCategory && publications.length > 0 && (
              <Card className="p-6 sm:p-8 bg-celc-dark text-white flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                <div className="space-y-1.5">
                  <Badge className="bg-celc-accent text-celc-dark border-0">
                    <Award className="h-3.5 w-3.5" />
                    Scopus-Indexed Research
                  </Badge>
                  <h2 className="text-xl sm:text-2xl font-extrabold">
                    Publikasi Internasional Teknologi Membran
                  </h2>
                  <p className="text-sm text-zinc-300">
                    Jelajahi {publications.length} publikasi Scopus pilihan sebagai referensi riset
                    dan Tugas Akhir.
                  </p>
                </div>
                <Button variant="accent" asChild className="shrink-0">
                  <Link href="/blog?tab=scopus">
                    Lihat Publikasi <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </Card>
            )}
          </div>
        )}
      </div>
    </PublicShell>
  );
}
