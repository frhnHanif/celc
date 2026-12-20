"use server";

import { revalidatePath } from "next/cache";
import { PostCategory } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { slugify } from "@/lib/utils";
import { deleteUploadedImage } from "@/lib/storage";
import type { AdminResult } from "@/actions/admin-videos";

const ARTICLE_MEDIA_URL_RE =
  /(?:\/api\/media\/articles\/[a-z0-9._-]+|\/api\/uploads\/articles-[a-z0-9._-]+|https:\/\/[a-z0-9.-]+\.public\.blob\.vercel-storage\.com\/articles\/[a-z0-9._-]+)/gi;

function extractArticleMediaUrls(markdown: string): Set<string> {
  const matches = markdown.match(ARTICLE_MEDIA_URL_RE) ?? [];
  return new Set(matches);
}

const postSchema = z.object({
  title: z.string().trim().min(3, "Judul artikel minimal 3 karakter.").max(180),
  slug: z.string().trim().optional(),
  category: z.nativeEnum(PostCategory).default(PostCategory.chemical_engineering),
  thumbnailUrl: z.string().trim().optional(),
  content: z.string().trim().min(20, "Konten artikel minimal 20 karakter."),
  status: z.enum(["draft", "published"]),
});

export async function createPostAction(formData: FormData): Promise<AdminResult> {
  const user = await requireAdmin();

  const parsed = postSchema.safeParse({
    title: formData.get("title"),
    slug: formData.get("slug") || undefined,
    category: formData.get("category") || "chemical_engineering",
    thumbnailUrl: formData.get("thumbnailUrl") || undefined,
    content: formData.get("content"),
    status: formData.get("status") === "published" ? "published" : "draft",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data artikel tidak valid." };
  }

  const slug = slugify(parsed.data.slug || parsed.data.title);
  const exists = await prisma.post.findUnique({ where: { slug } });
  if (exists) {
    return { error: "Slug artikel sudah digunakan." };
  }

  await prisma.post.create({
    data: {
      title: parsed.data.title,
      slug,
      category: parsed.data.category,
      thumbnailUrl: parsed.data.thumbnailUrl || null,
      content: parsed.data.content,
      authorId: user.id,
      status: parsed.data.status,
      publishedAt: parsed.data.status === "published" ? new Date() : null,
    },
  });

  revalidatePath("/admin/posts");
  revalidatePath("/blog");
  revalidatePath("/");
  return { success: "Artikel berhasil disimpan." };
}

export async function updatePostAction(id: string, formData: FormData): Promise<AdminResult> {
  await requireAdmin();

  const parsed = postSchema.safeParse({
    title: formData.get("title"),
    slug: formData.get("slug") || undefined,
    category: formData.get("category") || "chemical_engineering",
    thumbnailUrl: formData.get("thumbnailUrl") || undefined,
    content: formData.get("content"),
    status: formData.get("status") === "published" ? "published" : "draft",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data artikel tidak valid." };
  }

  const slug = slugify(parsed.data.slug || parsed.data.title);
  const existing = await prisma.post.findUnique({ where: { id } });
  if (!existing) return { error: "Artikel tidak ditemukan." };

  const duplicate = await prisma.post.findFirst({
    where: { slug, NOT: { id } },
  });
  if (duplicate) {
    return { error: "Slug artikel sudah digunakan artikel lain." };
  }

  const nextThumbnailUrl = parsed.data.thumbnailUrl || null;

  await prisma.post.update({
    where: { id },
    data: {
      title: parsed.data.title,
      slug,
      category: parsed.data.category,
      thumbnailUrl: nextThumbnailUrl,
      content: parsed.data.content,
      status: parsed.data.status,
      publishedAt:
        parsed.data.status === "published" ? existing.publishedAt ?? new Date() : null,
    },
  });

  const prevInlineUrls = extractArticleMediaUrls(existing.content);
  const nextInlineUrls = extractArticleMediaUrls(parsed.data.content);

  if (
    existing.thumbnailUrl &&
    existing.thumbnailUrl !== nextThumbnailUrl &&
    !nextInlineUrls.has(existing.thumbnailUrl)
  ) {
    await deleteUploadedImage(existing.thumbnailUrl);
  }

  for (const prevUrl of prevInlineUrls) {
    if (!nextInlineUrls.has(prevUrl) && prevUrl !== nextThumbnailUrl) {
      await deleteUploadedImage(prevUrl);
    }
  }

  revalidatePath("/admin/posts");
  revalidatePath("/blog");
  revalidatePath(`/blog/${slug}`);
  revalidatePath("/");
  return { success: "Artikel berhasil diperbarui." };
}

export async function togglePostStatusAction(id: string): Promise<AdminResult> {
  await requireAdmin();
  const post = await prisma.post.findUnique({ where: { id } });
  if (!post) return { error: "Artikel tidak ditemukan." };

  const nextStatus = post.status === "published" ? "draft" : "published";
  await prisma.post.update({
    where: { id },
    data: {
      status: nextStatus,
      publishedAt: nextStatus === "published" ? post.publishedAt ?? new Date() : null,
    },
  });

  revalidatePath("/admin/posts");
  revalidatePath("/blog");
  revalidatePath(`/blog/${post.slug}`);
  revalidatePath("/");
  return {
    success:
      nextStatus === "published"
        ? "Artikel berhasil dipublikasikan."
        : "Artikel dikembalikan ke Draft.",
  };
}

export async function deletePostAction(id: string): Promise<AdminResult> {
  await requireAdmin();
  const previous = await prisma.post.findUnique({
    where: { id },
    select: { thumbnailUrl: true, content: true },
  });
  await prisma.post.delete({ where: { id } });

  const urlsToDelete = new Set<string>();
  if (previous?.thumbnailUrl) urlsToDelete.add(previous.thumbnailUrl);
  if (previous?.content) {
    for (const url of extractArticleMediaUrls(previous.content)) {
      urlsToDelete.add(url);
    }
  }
  for (const url of urlsToDelete) {
    await deleteUploadedImage(url);
  }

  revalidatePath("/admin/posts");
  revalidatePath("/blog");
  revalidatePath("/");
  return { success: "Artikel berhasil dihapus." };
}

// --- Scopus Publications CRUD ---
const publicationSchema = z.object({
  title: z.string().trim().min(5, "Judul publikasi minimal 5 karakter.").max(300),
  authors: z.string().trim().min(3, "Nama penulis wajib diisi.").max(300),
  journal: z.string().trim().min(3, "Nama jurnal wajib diisi.").max(200),
  year: z.coerce.number().int().min(1990).max(2100),
  quartile: z.string().trim().max(20).optional(),
  doi: z.string().trim().max(150).optional(),
  externalUrl: z.string().trim().url("URL jurnal harus valid.").optional().or(z.literal("")),
  abstract: z.string().trim().max(3000).optional(),
  topic: z.string().trim().min(2).max(120).default("Teknologi Membran"),
  order: z.coerce.number().int().min(0).default(0),
  isFeatured: z.boolean(),
});

export async function createPublicationAction(formData: FormData): Promise<AdminResult> {
  await requireAdmin();
  const parsed = publicationSchema.safeParse({
    title: formData.get("title"),
    authors: formData.get("authors"),
    journal: formData.get("journal"),
    year: formData.get("year") || new Date().getFullYear(),
    quartile: formData.get("quartile") || undefined,
    doi: formData.get("doi") || undefined,
    externalUrl: formData.get("externalUrl") || "",
    abstract: formData.get("abstract") || undefined,
    topic: formData.get("topic") || "Teknologi Membran",
    order: formData.get("order") || 0,
    isFeatured: formData.get("isFeatured") === "true",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data publikasi tidak valid." };
  }

  await prisma.publication.create({
    data: {
      title: parsed.data.title,
      authors: parsed.data.authors,
      journal: parsed.data.journal,
      year: parsed.data.year,
      quartile: parsed.data.quartile || null,
      doi: parsed.data.doi || null,
      externalUrl: parsed.data.externalUrl || null,
      abstract: parsed.data.abstract || null,
      topic: parsed.data.topic,
      order: parsed.data.order,
      isFeatured: parsed.data.isFeatured,
    },
  });

  revalidatePath("/admin/posts");
  revalidatePath("/blog");
  revalidatePath("/founder");
  return { success: "Publikasi Scopus berhasil ditambahkan." };
}

export async function updatePublicationAction(
  id: string,
  formData: FormData
): Promise<AdminResult> {
  await requireAdmin();
  const parsed = publicationSchema.safeParse({
    title: formData.get("title"),
    authors: formData.get("authors"),
    journal: formData.get("journal"),
    year: formData.get("year") || new Date().getFullYear(),
    quartile: formData.get("quartile") || undefined,
    doi: formData.get("doi") || undefined,
    externalUrl: formData.get("externalUrl") || "",
    abstract: formData.get("abstract") || undefined,
    topic: formData.get("topic") || "Teknologi Membran",
    order: formData.get("order") || 0,
    isFeatured: formData.get("isFeatured") === "true",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data publikasi tidak valid." };
  }

  await prisma.publication.update({
    where: { id },
    data: {
      title: parsed.data.title,
      authors: parsed.data.authors,
      journal: parsed.data.journal,
      year: parsed.data.year,
      quartile: parsed.data.quartile || null,
      doi: parsed.data.doi || null,
      externalUrl: parsed.data.externalUrl || null,
      abstract: parsed.data.abstract || null,
      topic: parsed.data.topic,
      order: parsed.data.order,
      isFeatured: parsed.data.isFeatured,
    },
  });

  revalidatePath("/admin/posts");
  revalidatePath("/blog");
  revalidatePath("/founder");
  return { success: "Publikasi Scopus berhasil diperbarui." };
}

export async function deletePublicationAction(id: string): Promise<AdminResult> {
  await requireAdmin();
  await prisma.publication.delete({ where: { id } });
  revalidatePath("/admin/posts");
  revalidatePath("/blog");
  revalidatePath("/founder");
  return { success: "Publikasi Scopus berhasil dihapus." };
}
