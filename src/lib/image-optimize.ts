import sharp, { type Metadata } from "sharp";

export const MAX_RAW_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB (di bawah limit 4,5 MB Vercel)
export const MAX_OPTIMIZED_BYTES = 1.5 * 1024 * 1024; // 1,5 MB setelah kompresi

export type UploadRole = "free" | "paid" | "admin" | "superadmin";

export interface FolderPreset {
  blobPrefix: "articles" | "products" | "avatars" | "gallery" | "proofs" | "qris";
  maxWidth: number;
  maxHeight: number;
  quality: number;
  lossless: boolean;
  allowedRoles: UploadRole[];
}

export const FOLDER_PRESETS = {
  articles: {
    blobPrefix: "articles",
    maxWidth: 1200,
    maxHeight: 1200,
    quality: 80,
    lossless: false,
    allowedRoles: ["admin", "superadmin"],
  },
  posts: {
    blobPrefix: "articles",
    maxWidth: 1200,
    maxHeight: 1200,
    quality: 80,
    lossless: false,
    allowedRoles: ["admin", "superadmin"],
  },
  products: {
    blobPrefix: "products",
    maxWidth: 1080,
    maxHeight: 1080,
    quality: 82,
    lossless: false,
    allowedRoles: ["admin", "superadmin"],
  },
  avatars: {
    blobPrefix: "avatars",
    maxWidth: 800,
    maxHeight: 800,
    quality: 82,
    lossless: false,
    allowedRoles: ["admin", "superadmin"],
  },
  team: {
    blobPrefix: "avatars",
    maxWidth: 800,
    maxHeight: 800,
    quality: 82,
    lossless: false,
    allowedRoles: ["admin", "superadmin"],
  },
  testimonials: {
    blobPrefix: "avatars",
    maxWidth: 600,
    maxHeight: 600,
    quality: 80,
    lossless: false,
    allowedRoles: ["admin", "superadmin"],
  },
  founder: {
    blobPrefix: "avatars",
    maxWidth: 1000,
    maxHeight: 1000,
    quality: 85,
    lossless: false,
    allowedRoles: ["superadmin"],
  },
  gallery: {
    blobPrefix: "gallery",
    maxWidth: 1400,
    maxHeight: 1400,
    quality: 80,
    lossless: false,
    allowedRoles: ["admin", "superadmin"],
  },
  proofs: {
    blobPrefix: "proofs",
    maxWidth: 1400,
    maxHeight: 1400,
    quality: 82,
    lossless: false,
    allowedRoles: ["free", "paid", "admin", "superadmin"],
  },
  qris: {
    blobPrefix: "qris",
    maxWidth: 1000,
    maxHeight: 1000,
    quality: 95,
    lossless: true,
    allowedRoles: ["superadmin"],
  },
} satisfies Record<string, FolderPreset>;

export type UploadFolderKey = keyof typeof FOLDER_PRESETS;

export function resolveFolderPreset(folder: string): FolderPreset | null {
  const key = folder.trim().toLowerCase();
  if (Object.prototype.hasOwnProperty.call(FOLDER_PRESETS, key)) {
    return FOLDER_PRESETS[key as UploadFolderKey];
  }
  return null;
}

export function canUploadToFolder(folder: string, role: string): boolean {
  const preset = resolveFolderPreset(folder);
  if (!preset) return false;
  return preset.allowedRoles.includes(role as UploadRole);
}

export interface OptimizedImageResult {
  buffer: Buffer;
  mimeType: "image/webp";
  sizeBytes: number;
  width: number;
  height: number;
}

const VALID_INPUT_FORMATS = new Set(["jpeg", "png", "webp", "avif", "gif"]);

export async function compressToWebp(
  inputBuffer: Buffer,
  preset: FolderPreset
): Promise<OptimizedImageResult> {
  let metadata: Metadata;
  try {
    metadata = await sharp(inputBuffer, { failOn: "error" }).metadata();
  } catch {
    throw new Error("File bukan gambar valid. Gunakan format JPG, PNG, atau WebP.");
  }

  if (!metadata.format || !VALID_INPUT_FORMATS.has(metadata.format)) {
    throw new Error("File bukan gambar valid. Gunakan format JPG, PNG, atau WebP.");
  }

  const render = async (quality: number) =>
    sharp(inputBuffer)
      .rotate()
      .resize({
        width: preset.maxWidth,
        height: preset.maxHeight,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({
        quality,
        lossless: preset.lossless,
        effort: 4,
      })
      .toBuffer({ resolveWithObject: true });

  let result = await render(preset.quality);

  if (!preset.lossless && result.data.byteLength > MAX_OPTIMIZED_BYTES) {
    result = await render(68);
  }

  if (result.data.byteLength > MAX_OPTIMIZED_BYTES) {
    throw new Error(
      "Ukuran gambar setelah kompresi masih melebihi 1,5 MB. Gunakan gambar beresolusi lebih kecil."
    );
  }

  return {
    buffer: result.data,
    mimeType: "image/webp",
    sizeBytes: result.data.byteLength,
    width: result.info.width,
    height: result.info.height,
  };
}
