import { get } from "@vercel/blob";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { getBlobClientOptions, resolveBlobAuth } from "@/lib/storage";

export const runtime = "nodejs";

const ALLOWED_FOLDERS = new Set([
  "articles",
  "products",
  "avatars",
  "gallery",
  "proofs",
  "qris",
]);

const SAFE_PATHNAME_RE = /^[a-z0-9/_.-]+$/i;

export async function GET(
  request: Request,
  context: { params: Promise<{ pathname: string[] }> }
) {
  const { pathname: segments } = await context.params;
  if (!Array.isArray(segments) || segments.length < 2) {
    return NextResponse.json({ error: "Path media tidak valid." }, { status: 400 });
  }

  const topFolder = segments[0]?.toLowerCase() ?? "";
  const blobPathname = segments.join("/");

  if (
    !ALLOWED_FOLDERS.has(topFolder) ||
    !SAFE_PATHNAME_RE.test(blobPathname) ||
    blobPathname.includes("..")
  ) {
    return NextResponse.json({ error: "Path media tidak valid." }, { status: 400 });
  }

  const isProof = topFolder === "proofs";
  const mediaUrl = `/api/media/${blobPathname}`;

  if (isProof) {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });
    }

    if (user.role !== "superadmin") {
      const [asset, transaction] = await Promise.all([
        prisma.mediaAsset.findUnique({
          where: { url: mediaUrl },
          select: { uploadedById: true },
        }),
        prisma.transaction.findFirst({
          where: { proofUrl: mediaUrl, userId: user.id },
          select: { id: true },
        }),
      ]);

      const isOwner = asset?.uploadedById === user.id || Boolean(transaction);
      if (!isOwner) {
        return NextResponse.json({ error: "Akses bukti transfer ditolak." }, { status: 403 });
      }
    }
  }

  const blobAuth = resolveBlobAuth();
  if (!blobAuth.configured) {
    return NextResponse.json({ error: "Storage belum dikonfigurasi." }, { status: 503 });
  }

  try {
    const result = await get(blobPathname, {
      access: "private",
      ifNoneMatch: request.headers.get("if-none-match") ?? undefined,
      ...getBlobClientOptions(blobAuth),
    });

    if (!result) {
      return NextResponse.json({ error: "File tidak ditemukan." }, { status: 404 });
    }

    const cacheControl = isProof
      ? "private, max-age=3600"
      : "public, max-age=31536000, immutable";

    if (result.statusCode === 304) {
      return new NextResponse(null, {
        status: 304,
        headers: {
          ETag: result.blob.etag,
          "Cache-Control": cacheControl,
        },
      });
    }

    return new NextResponse(result.stream, {
      status: 200,
      headers: {
        "Content-Type": result.blob.contentType || "image/webp",
        "Cache-Control": cacheControl,
        ETag: result.blob.etag,
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Media proxy error:", error);
    return NextResponse.json({ error: "Gagal memuat file media." }, { status: 502 });
  }
}
