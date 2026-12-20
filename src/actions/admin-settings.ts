"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireSuperadmin } from "@/lib/auth-helpers";
import { deleteUploadedImage } from "@/lib/storage";
import type { AdminResult } from "@/actions/admin-videos";

async function upsertSetting(key: string, value: string, description: string) {
  await prisma.setting.upsert({
    where: { key },
    update: { value },
    create: { key, value, description },
  });
}

const paymentSettingsSchema = z.object({
  bankName: z.string().trim().min(2, "Nama bank wajib diisi."),
  accountNumber: z.string().trim().min(5, "Nomor rekening wajib diisi."),
  accountHolder: z.string().trim().min(2, "Nama pemilik rekening wajib diisi."),
  qrisUrl: z.string().trim().optional(),
  adminWa: z
    .string()
    .trim()
    .regex(/^\d{9,16}$/, "Nomor WhatsApp harus berupa angka (contoh: 6281234567890)."),
  adminEmail: z.string().trim().email("Format email owner tidak valid."),
  memberWaGroupLink: z
    .string()
    .trim()
    .url("Link grup WA Member Paid harus URL valid.")
    .optional()
    .or(z.literal("")),
  membershipMonthlyPrice: z.coerce
    .number()
    .int()
    .min(5000, "Harga bulanan minimal Rp 5.000."),
  membershipSemesterPrice: z.coerce
    .number()
    .int()
    .min(10000, "Harga per-semester minimal Rp 10.000."),
});

export async function updatePaymentSettingsAction(formData: FormData): Promise<AdminResult> {
  await requireSuperadmin();

  const parsed = paymentSettingsSchema.safeParse({
    bankName: formData.get("bankName"),
    accountNumber: formData.get("accountNumber"),
    accountHolder: formData.get("accountHolder"),
    qrisUrl: formData.get("qrisUrl") || "",
    adminWa: String(formData.get("adminWa") ?? "").replace(/[^\d]/g, ""),
    adminEmail: formData.get("adminEmail"),
    memberWaGroupLink: formData.get("memberWaGroupLink") || "",
    membershipMonthlyPrice: formData.get("membershipMonthlyPrice"),
    membershipSemesterPrice: formData.get("membershipSemesterPrice"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Pengaturan tidak valid." };
  }

  const prevQrisSetting = await prisma.setting.findUnique({
    where: { key: "QRIS_URL" },
    select: { value: true },
  });
  const nextQrisUrl = parsed.data.qrisUrl ?? "";

  const bankInfoJson = JSON.stringify({
    bankName: parsed.data.bankName,
    accountNumber: parsed.data.accountNumber,
    accountHolder: parsed.data.accountHolder,
  });

  await Promise.all([
    upsertSetting("BANK_INFO", bankInfoJson, "Informasi rekening bank transfer manual (JSON)."),
    upsertSetting("QRIS_URL", nextQrisUrl, "URL gambar QRIS statis."),
    upsertSetting("ADMIN_WA", parsed.data.adminWa, "Nomor WhatsApp Admin (format 628xxx)."),
    upsertSetting("ADMIN_EMAIL", parsed.data.adminEmail, "Email Gmail Owner untuk rekap kelas offline."),
    upsertSetting(
      "MEMBER_WA_GROUP_LINK",
      parsed.data.memberWaGroupLink ?? "",
      "Link invite grup WhatsApp khusus Member Paid."
    ),
    upsertSetting(
      "MEMBERSHIP_MONTHLY_PRICE",
      String(parsed.data.membershipMonthlyPrice),
      "Harga membership bulanan (Rp)."
    ),
    upsertSetting(
      "MEMBERSHIP_SEMESTER_PRICE",
      String(parsed.data.membershipSemesterPrice),
      "Harga membership per-semester 6 bulan (Rp)."
    ),
    upsertSetting(
      "MEMBERSHIP_PRICE",
      String(parsed.data.membershipMonthlyPrice),
      "Alias harga bulanan."
    ),
  ]);

  if (prevQrisSetting?.value && prevQrisSetting.value !== nextQrisUrl) {
    await deleteUploadedImage(prevQrisSetting.value);
  }

  revalidatePath("/", "layout");
  return { success: "Pengaturan pembayaran, harga & grup WA member berhasil disimpan." };
}

export async function updateClassSettingsAction(formData: FormData): Promise<AdminResult> {
  await requireSuperadmin();

  const offlineClassGuide = String(formData.get("offlineClassGuide") ?? "").trim();
  const privateTitle = String(formData.get("privateTitle") ?? "").trim();
  const privatePrice = String(formData.get("privatePrice") ?? "").trim();
  const privateDetails = String(formData.get("privateDetails") ?? "").trim();
  const groupTitle = String(formData.get("groupTitle") ?? "").trim();
  const groupPrice = String(formData.get("groupPrice") ?? "").trim();
  const groupDetails = String(formData.get("groupDetails") ?? "").trim();
  const technicalNotes = String(formData.get("technicalNotes") ?? "").trim();
  const rawFaqs = String(formData.get("faqsText") ?? "");

  const faqs = rawFaqs
    .split(/\n\s*\n/)
    .map((block) => {
      const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
      const q = (lines[0] ?? "").replace(/^Q:\s*/i, "");
      const a = lines.slice(1).join(" ").replace(/^A:\s*/i, "");
      return q && a ? { q, a } : null;
    })
    .filter((x): x is { q: string; a: string } => Boolean(x));

  if (!privateTitle || !groupTitle) {
    return { error: "Judul paket Private & Group wajib diisi." };
  }

  await Promise.all([
    upsertSetting(
      "OFFLINE_CLASS_GUIDE",
      offlineClassGuide,
      "Ketentuan teknis pendaftaran kelas offline UTS/UAS."
    ),
    upsertSetting(
      "PRIVATE_CLASS_CONFIG",
      JSON.stringify({
        privateTitle,
        privatePrice,
        privateDetails,
        groupTitle,
        groupPrice,
        groupDetails,
        technicalNotes,
        faqs,
      }),
      "Konfigurasi Private & Group Class serta FAQ."
    ),
  ]);

  revalidatePath("/classes");
  revalidatePath("/private-class");
  return { success: "Pengaturan Kelas Offline & Private/Group Class berhasil disimpan." };
}

export async function updateFounderSettingsAction(formData: FormData): Promise<AdminResult> {
  await requireSuperadmin();

  const name = String(formData.get("name") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const photoUrl = String(formData.get("photoUrl") ?? "").trim();
  const tagline = String(formData.get("tagline") ?? "").trim();
  const expertise = String(formData.get("expertise") ?? "").trim();
  const bio = String(formData.get("bio") ?? "").trim();

  if (!name || !bio) return { error: "Nama dan bio Founder wajib diisi." };

  const milestones = String(formData.get("milestonesText") ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [year, mTitle, ...rest] = line.split("|").map((s) => s.trim());
      return { year: year || "", title: mTitle || "", detail: rest.join(" | ") };
    })
    .filter((m) => m.year && m.title);

  const teachingExperience = String(formData.get("teachingText") ?? "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const researchFocus = String(formData.get("researchText") ?? "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const prevFounderSetting = await prisma.setting.findUnique({
    where: { key: "FOUNDER_PROFILE" },
    select: { value: true },
  });
  let prevFounderPhoto: string | null = null;
  if (prevFounderSetting?.value) {
    try {
      const parsedPrev = JSON.parse(prevFounderSetting.value) as { photoUrl?: string };
      prevFounderPhoto = parsedPrev.photoUrl ?? null;
    } catch {
      prevFounderPhoto = null;
    }
  }

  await upsertSetting(
    "FOUNDER_PROFILE",
    JSON.stringify({
      name,
      title,
      photoUrl,
      tagline,
      expertise,
      bio,
      milestones,
      teachingExperience,
      researchFocus,
    }),
    "Profil lengkap Founder CELC."
  );

  if (prevFounderPhoto && prevFounderPhoto !== photoUrl) {
    await deleteUploadedImage(prevFounderPhoto);
  }

  revalidatePath("/founder");
  return { success: "Profil Founder berhasil diperbarui." };
}

export async function updateAboutSettingsAction(formData: FormData): Promise<AdminResult> {
  await requireSuperadmin();

  const intro = String(formData.get("intro") ?? "").trim();
  const vision = String(formData.get("vision") ?? "").trim();
  if (!intro || !vision) return { error: "Intro dan Visi About Us wajib diisi." };

  const mission = String(formData.get("missionText") ?? "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const logoMeaning = String(formData.get("logoMeaningText") ?? "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const [element, ...rest] = l.split("|").map((s) => s.trim());
      return { element: element || "", meaning: rest.join(" | ") };
    })
    .filter((m) => m.element && m.meaning);

  await upsertSetting(
    "ABOUT_US_CONFIG",
    JSON.stringify({ intro, vision, mission, logoMeaning }),
    "Konten About Us, visi misi, dan makna visual logo."
  );

  revalidatePath("/about");
  return { success: "Konten About Us berhasil diperbarui." };
}
