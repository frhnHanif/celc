"use client";

export const MAX_CLIENT_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB

export const UPLOAD_HINT_TEXT =
  "Format JPG, PNG, atau WebP (maks. 4 MB) — otomatis dikonversi ke WebP agar ringan & hemat storage.";

export const QRIS_UPLOAD_HINT_TEXT =
  "Format PNG, JPG, atau WebP (maks. 4 MB) — disimpan lossless WebP agar QR tetap tajam.";

export type ClientUploadFolder =
  | "articles"
  | "products"
  | "avatars"
  | "gallery"
  | "proofs"
  | "qris"
  | "founder";

const CLIENT_PRESETS: Record<
  ClientUploadFolder,
  { maxDimension: number; quality: number; lossless: boolean }
> = {
  articles: { maxDimension: 1200, quality: 0.8, lossless: false },
  products: { maxDimension: 1080, quality: 0.82, lossless: false },
  avatars: { maxDimension: 800, quality: 0.82, lossless: false },
  gallery: { maxDimension: 1400, quality: 0.8, lossless: false },
  proofs: { maxDimension: 1400, quality: 0.82, lossless: false },
  founder: { maxDimension: 1000, quality: 0.85, lossless: false },
  qris: { maxDimension: 1000, quality: 0.95, lossless: true },
};

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb < 10 ? kb.toFixed(1) : Math.round(kb)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(mb < 10 ? 2 : 1)} MB`;
}

function loadImageElement(file: File): Promise<{
  source: CanvasImageSource;
  width: number;
  height: number;
  cleanup: () => void;
}> {
  if (typeof createImageBitmap === "function") {
    return createImageBitmap(file).then((bitmap) => ({
      source: bitmap,
      width: bitmap.width,
      height: bitmap.height,
      cleanup: () => bitmap.close(),
    }));
  }

  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () =>
      resolve({
        source: img,
        width: img.naturalWidth,
        height: img.naturalHeight,
        cleanup: () => URL.revokeObjectURL(objectUrl),
      });
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Gagal membaca gambar."));
    };
    img.src = objectUrl;
  });
}

export async function compressFileBrowser(
  file: File,
  options?: { maxDimension?: number; quality?: number; lossless?: boolean }
): Promise<File> {
  const maxDimension = options?.maxDimension ?? 1400;
  const quality = options?.quality ?? 0.8;
  const lossless = options?.lossless ?? false;

  if (lossless && file.size <= 3.8 * 1024 * 1024) {
    return file;
  }

  try {
    const loaded = await loadImageElement(file);
    try {
      const { width, height } = loaded;
      if (width <= 0 || height <= 0) return file;

      const scale = Math.min(1, maxDimension / Math.max(width, height));
      const targetW = Math.max(1, Math.round(width * scale));
      const targetH = Math.max(1, Math.round(height * scale));

      const canvas = document.createElement("canvas");
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext("2d");
      if (!ctx) return file;

      ctx.drawImage(loaded.source, 0, 0, targetW, targetH);

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/webp", quality)
      );

      if (!blob || blob.type !== "image/webp") {
        return file;
      }

      if (blob.size < file.size || file.size > 3.8 * 1024 * 1024) {
        const baseName = file.name.replace(/\.[^.]+$/, "") || "image";
        return new File([blob], `${baseName}.webp`, { type: "image/webp" });
      }

      return file;
    } finally {
      loaded.cleanup();
    }
  } catch {
    return file;
  }
}

export interface UploadedImageResponse {
  url: string;
  sizeBytes?: number;
  width?: number;
  height?: number;
  mimeType?: string;
}

export async function uploadImageFile(
  file: File,
  folder: ClientUploadFolder
): Promise<UploadedImageResponse> {
  if (!file.type.startsWith("image/") || file.type === "image/svg+xml") {
    throw new Error("Format file harus JPG, PNG, atau WebP.");
  }

  const preset = CLIENT_PRESETS[folder];
  const prepared = await compressFileBrowser(file, preset);

  if (prepared.size > MAX_CLIENT_UPLOAD_BYTES) {
    throw new Error(
      `Ukuran file terlalu besar (${formatBytes(prepared.size)}). Maksimal 4 MB.`
    );
  }

  const fd = new FormData();
  fd.append("file", prepared);
  fd.append("folder", folder);

  const res = await fetch("/api/upload", { method: "POST", body: fd });
  const data = (await res.json()) as Partial<UploadedImageResponse> & { error?: string };

  if (!res.ok || !data.url) {
    throw new Error(data.error ?? "Gagal mengunggah gambar.");
  }

  return {
    url: data.url,
    sizeBytes: data.sizeBytes,
    width: data.width,
    height: data.height,
    mimeType: data.mimeType,
  };
}
