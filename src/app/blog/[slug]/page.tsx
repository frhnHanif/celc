import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, User as UserIcon } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatDate, getInitials, stripMarkdown } from "@/lib/utils";
import { POST_CATEGORY_LABELS } from "@/lib/constants";
import { PublicShell } from "@/components/layout/public-shell";
import { MarkdownContent } from "@/components/blog/markdown-content";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { SmartImage } from "@/components/ui/smart-image";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.post.findFirst({
    where: { slug, status: "published" },
    select: { title: true, content: true },
  });
  if (!post) return { title: "Artikel Tidak Ditemukan" };
  return {
    title: post.title,
    description: stripMarkdown(post.content, 155),
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await prisma.post.findFirst({
    where: { slug, status: "published" },
    include: {
      author: {
        select: { name: true, role: true, bio: true, avatarUrl: true },
      },
    },
  });

  if (!post) notFound();

  return (
    <PublicShell>
      <article className="mx-auto max-w-3xl px-4 sm:px-6 py-6">
        <Link
          href="/blog"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-celc-muted hover:text-celc-primary transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Semua Artikel Keilmuan
        </Link>

        <header className="mb-8">
          <Badge variant="offline" className="mb-4">
            {POST_CATEGORY_LABELS[post.category] ?? "Artikel Keilmuan"}
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-celc-dark leading-tight">
            {post.title}
          </h1>

          <div className="mt-5 flex flex-wrap items-center gap-4 text-sm text-celc-muted">
            <span className="inline-flex items-center gap-1.5 font-medium text-celc-dark">
              <UserIcon className="h-4 w-4 text-celc-primary" />
              {post.author.name}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-celc-primary" />
              {formatDate(post.publishedAt ?? post.createdAt)}
            </span>
          </div>
        </header>

        {post.thumbnailUrl && (
          <div className="relative mb-8 aspect-[16/9] max-h-[420px] w-full overflow-hidden rounded-2xl border border-celc-border shadow-sm bg-zinc-100">
            <SmartImage
              src={post.thumbnailUrl}
              alt={post.title}
              fill
              preload
              fetchPriority="high"
              sizes="(max-width: 1024px) 100vw, 896px"
              className="object-cover"
            />
          </div>
        )}

        <Card className="p-6 sm:p-10">
          <MarkdownContent content={post.content} />
        </Card>

        {/* Author Bio */}
        <Card className="mt-8 p-6 flex items-start gap-4 bg-zinc-50">
          <Avatar className="h-14 w-14 shrink-0">
            {post.author.avatarUrl && (
              <AvatarImage src={post.author.avatarUrl} alt={post.author.name} />
            )}
            <AvatarFallback className="text-base">{getInitials(post.author.name)}</AvatarFallback>
          </Avatar>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-bold text-celc-dark">{post.author.name}</p>
              <Badge variant={post.author.role === "superadmin" ? "dark" : "offline"}>
                {post.author.role === "superadmin" ? "Founder & Lead" : "Tutor & Kurator"}
              </Badge>
            </div>
            <p className="mt-1.5 text-sm text-celc-muted leading-relaxed">
              {post.author.bio ?? "Tim pengajar & kurator keilmuan di Chemical Engineering Learning Center."}
            </p>
          </div>
        </Card>
      </article>
    </PublicShell>
  );
}
