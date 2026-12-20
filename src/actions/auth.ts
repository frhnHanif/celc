"use server";

import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { signIn, signOut } from "@/auth";
import { AuthError } from "next-auth";

const registerSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter.").max(100),
  email: z.string().trim().email("Format email tidak valid."),
  password: z.string().min(6, "Password minimal 6 karakter.").max(100),
});

export interface ActionResult {
  error?: string;
  success?: string;
}

function sanitizeCallbackUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "/dashboard";

  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return "/dashboard";
    }

    const allowedOrigins = new Set<string>();
    if (process.env.NEXT_PUBLIC_APP_URL) {
      try {
        allowedOrigins.add(new URL(process.env.NEXT_PUBLIC_APP_URL).origin);
      } catch {
        // Ignore invalid env URL
      }
    }

    const isLocalhost =
      parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1";

    if (allowedOrigins.has(parsed.origin) || isLocalhost) {
      return `${parsed.pathname}${parsed.search}`;
    }
  } catch {
    return "/dashboard";
  }

  return "/dashboard";
}

export async function loginAction(
  _prevState: ActionResult | undefined,
  formData: FormData
): Promise<ActionResult> {
  const email = String(formData.get("email") ?? "").toLowerCase().trim();
  const password = String(formData.get("password") ?? "");
  const safeRedirect = sanitizeCallbackUrl(String(formData.get("callbackUrl") ?? "/dashboard"));

  if (!email || !password) {
    return { error: "Email dan password wajib diisi." };
  }

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: safeRedirect,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      if (error.type === "CredentialsSignin") {
        return { error: "Email atau password salah." };
      }
      return { error: "Terjadi kesalahan saat proses login." };
    }
    throw error; // Re-throw Next.js redirect
  }

  return { success: "Berhasil masuk." };
}

export async function registerAction(
  _prevState: ActionResult | undefined,
  formData: FormData
): Promise<ActionResult> {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data tidak valid." };
  }

  const email = parsed.data.email.toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { error: "Email sudah terdaftar. Silakan masuk." };
  }

  const hashedPassword = await bcrypt.hash(parsed.data.password, 10);
  await prisma.user.create({
    data: {
      name: parsed.data.name,
      email,
      password: hashedPassword,
      role: "free",
    },
  });

  try {
    await signIn("credentials", {
      email,
      password: parsed.data.password,
      redirectTo: "/dashboard",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Akun berhasil dibuat. Silakan login secara manual." };
    }
    throw error;
  }

  return { success: "Akun berhasil dibuat." };
}

export async function logoutAction() {
  await signOut({ redirectTo: "/" });
}
