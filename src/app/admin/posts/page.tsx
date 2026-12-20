import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { PostsManager } from "@/components/admin/posts-manager";

export const metadata: Metadata = { title: "Kelola Artikel & Scopus" };
export const dynamic = "force-dynamic";

export default async function AdminPostsPage() {
  await requireAdmin();

  const [posts, publications] = await Promise.all([
    prisma.post.findMany({
      orderBy: [{ updatedAt: "desc" }],
      include: { author: { select: { name: true } } },
    }),
    prisma.publication.findMany({
      orderBy: [{ year: "desc" }, { order: "asc" }],
    }),
  ]);

  const serializedPosts = posts.map((p) => ({
    ...p,
    publishedAt: p.publishedAt ? p.publishedAt.toISOString() : null,
    createdAt: p.createdAt.toISOString(),
  }));

  return <PostsManager posts={serializedPosts} publications={publications} />;
}
