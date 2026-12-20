import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5MB

export async function saveUploadedImage(file: File, folder = "general"): Promise<string> {
  const ext = ALLOWED_TYPES[file.type];
  if (!ext) {
    throw new Error("Format file harus JPG, PNG, atau WebP.");
  }

  if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
    throw new Error("Ukuran file maksimal 5 MB.");
  }

  const safeFolder = folder.replace(/[^a-z0-9_-]/gi, "") || "general";
  const filename = `${safeFolder}-${Date.now()}-${randomUUID().slice(0, 8)}${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  // Use Vercel Blob when configured in production
  const blobToken = process.env.BLOB_READ_WRITE_TOKEN;
  if (blobToken) {
    const res = await fetch(`https://blob.vercel-storage.com/${filename}`, {
      method: "PUT",
      headers: {
        authorization: `Bearer ${blobToken}`,
        "x-content-type": file.type,
        "x-add-random-suffix": "0",
      },
      body: buffer,
    });

    if (!res.ok) {
      throw new Error("Gagal mengunggah gambar ke object storage.");
    }
    const data = (await res.json()) as { url: string };
    return data.url;
  }

  // Fallback: local public/uploads/ served reliably via /api/uploads/[filename]
  const uploadDir = path.join(process.cwd(), "public", "uploads");
  await mkdir(uploadDir, { recursive: true });
  await writeFile(path.join(uploadDir, filename), buffer);

  return `/api/uploads/${filename}`;
}
