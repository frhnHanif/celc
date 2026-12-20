import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-helpers";
import { canUploadToFolder, resolveFolderPreset } from "@/lib/image-optimize";
import { saveUploadedImage } from "@/lib/storage";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const folder = String(formData.get("folder") ?? "").trim();

    if (!resolveFolderPreset(folder)) {
      return NextResponse.json({ error: "Kategori folder unggahan tidak valid." }, { status: 400 });
    }

    if (!canUploadToFolder(folder, user.role)) {
      return NextResponse.json(
        { error: "Anda tidak memiliki izin untuk mengunggah ke kategori ini." },
        { status: 403 }
      );
    }

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "File gambar tidak ditemukan." }, { status: 400 });
    }

    const result = await saveUploadedImage(file, folder, user.id);
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal mengunggah gambar.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
