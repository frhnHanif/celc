import { randomUUID } from "crypto";
import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";
import { del, put } from "@vercel/blob";
import { prisma } from "@/lib/prisma";
import {
  compressToWebp,
  MAX_RAW_UPLOAD_BYTES,
  resolveFolderPreset,
} from "@/lib/image-optimize";

export interface SavedMediaResult {
  url: string;
  pathname: string;
  folder: string;
  mimeType: "image/webp";
  sizeBytes: number;
  width: number;
  height: number;
  storageType: "vercel_blob" | "local";
}

export const MAX_UPLOAD_BYTES = MAX_RAW_UPLOAD_BYTES;

function isVercelBlobUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return (
      parsed.protocol === "https:" &&
      parsed.hostname.endsWith(".public.blob.vercel-storage.com")
    );
  } catch {
    return false;
  }
}

export async function saveUploadedImage(
  file: File,
  folder = "articles",
  uploadedById?: string
): Promise<SavedMediaResult> {
  const preset = resolveFolderPreset(folder);
  if (!preset) {
    throw new Error("Kategori folder unggahan tidak valid.");
  }

  if (file.size <= 0 || file.size > MAX_RAW_UPLOAD_BYTES) {
    throw new Error("Ukuran file maksimal 4 MB.");
  }

  const rawBuffer = Buffer.from(await file.arrayBuffer());
  const optimized = await compressToWebp(rawBuffer, preset);

  const uniqueName = `${Date.now()}-${randomUUID().slice(0, 8)}.webp`;
  const pathname = `${preset.blobPrefix}/${uniqueName}`;
  const blobToken = process.env.BLOB_READ_WRITE_TOKEN;
  const blobAccess: "public" | "private" =
    process.env.BLOB_ACCESS === "public" ? "public" : "private";

  let url: string;
  let storageType: "vercel_blob" | "local";

  if (blobToken) {
    const blob = await put(pathname, optimized.buffer, {
      access: blobAccess,
      contentType: "image/webp",
      addRandomSuffix: false,
      cacheControlMaxAge: 31536000,
    });
    url = blobAccess === "private" ? `/api/media/${pathname}` : blob.url;
    storageType = "vercel_blob";
  } else {
    const localFilename = `${preset.blobPrefix}-${uniqueName}`;
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });
    await writeFile(path.join(uploadDir, localFilename), optimized.buffer);
    url = `/api/uploads/${localFilename}`;
    storageType = "local";
  }

  await prisma.mediaAsset.create({
    data: {
      url,
      pathname,
      folder: preset.blobPrefix,
      mimeType: optimized.mimeType,
      sizeBytes: optimized.sizeBytes,
      width: optimized.width,
      height: optimized.height,
      storageType,
      uploadedById: uploadedById ?? null,
    },
  });

  return {
    url,
    pathname,
    folder: preset.blobPrefix,
    mimeType: optimized.mimeType,
    sizeBytes: optimized.sizeBytes,
    width: optimized.width,
    height: optimized.height,
    storageType,
  };
}

export async function deleteUploadedImage(url: string | null | undefined): Promise<void> {
  const trimmed = url?.trim();
  if (!trimmed) return;

  // Abaikan aset statis & URL eksternal non-Blob
  if (trimmed.startsWith("/images/")) return;

  const isBlob = isVercelBlobUrl(trimmed);
  const isPrivateMedia = trimmed.startsWith("/api/media/");
  const isLocalUpload = trimmed.startsWith("/api/uploads/");

  if (!isBlob && !isPrivateMedia && !isLocalUpload) return;

  try {
    if (isPrivateMedia && process.env.BLOB_READ_WRITE_TOKEN) {
      const blobPathname = trimmed.slice("/api/media/".length);
      if (
        blobPathname &&
        /^[a-z0-9/_.-]+$/i.test(blobPathname) &&
        !blobPathname.includes("..")
      ) {
        await del(blobPathname);
      }
    } else if (isBlob && process.env.BLOB_READ_WRITE_TOKEN) {
      await del(trimmed);
    } else if (isLocalUpload) {
      const basename = path.basename(trimmed);
      if (/^[a-zA-Z0-9._-]+$/.test(basename) && !basename.includes("..")) {
        const uploadDir = path.resolve(process.cwd(), "public", "uploads");
        const targetPath = path.resolve(uploadDir, basename);
        if (targetPath.startsWith(uploadDir + path.sep)) {
          await unlink(targetPath).catch(() => {});
        }
      }
    }
  } catch (err) {
    console.warn("deleteUploadedImage storage warning:", err);
  }

  try {
    await prisma.mediaAsset.deleteMany({ where: { url: trimmed } });
  } catch (err) {
    console.warn("deleteUploadedImage db warning:", err);
  }
}

export interface StorageUsageSummary {
  isVercelBlobConfigured: boolean;
  totalFiles: number;
  totalBytes: number;
  quotaBytes: number;
  folders: Array<{
    folder: string;
    fileCount: number;
    sizeBytes: number;
  }>;
}

export async function getStorageUsageSummary(): Promise<StorageUsageSummary> {
  const grouped = await prisma.mediaAsset.groupBy({
    by: ["folder"],
    _count: { _all: true },
    _sum: { sizeBytes: true },
    orderBy: { folder: "asc" },
  });

  const folders = grouped.map((g) => ({
    folder: g.folder,
    fileCount: g._count._all,
    sizeBytes: g._sum.sizeBytes ?? 0,
  }));

  const totalFiles = folders.reduce((acc, f) => acc + f.fileCount, 0);
  const totalBytes = folders.reduce((acc, f) => acc + f.sizeBytes, 0);

  return {
    isVercelBlobConfigured: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
    totalFiles,
    totalBytes,
    quotaBytes: 1024 * 1024 * 1024, // 1 GB Vercel Blob Hobby tier
    folders,
  };
}
