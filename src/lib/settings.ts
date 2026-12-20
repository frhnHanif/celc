import { prisma } from "@/lib/prisma";

export interface BankInfo {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
}

export interface PrivateClassFaq {
  q: string;
  a: string;
}

export interface PrivateClassConfig {
  privateTitle: string;
  privatePrice: string;
  privateDetails: string;
  groupTitle: string;
  groupPrice: string;
  groupDetails: string;
  technicalNotes: string;
  faqs: PrivateClassFaq[];
}

export interface FounderMilestone {
  year: string;
  title: string;
  detail: string;
}

export interface FounderProfileConfig {
  name: string;
  title: string;
  photoUrl: string;
  tagline: string;
  expertise: string;
  bio: string;
  milestones: FounderMilestone[];
  teachingExperience: string[];
  researchFocus: string[];
}

export interface LogoMeaningItem {
  element: string;
  meaning: string;
}

export interface AboutUsConfig {
  intro: string;
  vision: string;
  mission: string[];
  logoMeaning: LogoMeaningItem[];
}

export interface SiteSettings {
  bankInfo: BankInfo;
  qrisUrl: string;
  adminWa: string;
  adminEmail: string;
  memberWaGroupLink: string;
  membershipMonthlyPrice: number;
  membershipSemesterPrice: number;
  membershipPrice: number;
  offlineClassGuide: string;
  privateClassConfig: PrivateClassConfig;
  founderProfile: FounderProfileConfig;
  aboutUsConfig: AboutUsConfig;
}

export const DEFAULT_BANK_INFO: BankInfo = {
  bankName: "Bank Mandiri",
  accountNumber: "1370019283746",
  accountHolder: "CELC Chemical Engineering",
};

export const DEFAULT_ADMIN_WA = "6281234567890";
export const DEFAULT_ADMIN_EMAIL = "celc.chemeng@gmail.com";
export const DEFAULT_MEMBER_WA_GROUP_LINK = "https://chat.whatsapp.com/CELC-Member-Diskusi";
export const DEFAULT_MEMBERSHIP_MONTHLY_PRICE = 49000;
export const DEFAULT_MEMBERSHIP_SEMESTER_PRICE = 249000;

export const DEFAULT_OFFLINE_CLASS_GUIDE = `1. Pendaftaran kelas persiapan UTS/UAS bersifat 1x bayar untuk 1 sesi/paket kelas.
2. Kelas akan resmi dibuka apabila kuota minimum peserta terpenuhi. Apabila belum terpenuhi hingga H-2, panitia akan menginformasikan opsi penjadwalan ulang atau refund penuh.
3. Saat checkout, cantumkan nomor WhatsApp aktif (dan pastikan email akun adalah Gmail aktif) agar tim CELC dapat mengonfirmasi list peserta ke koordinator.
4. Setelah pembayaran diverifikasi Superadmin, tautan grup WhatsApp peserta otomatis terbuka di menu Dashboard → Kelas Saya.`;

export const DEFAULT_PRIVATE_CLASS_CONFIG: PrivateClassConfig = {
  privateTitle: "Private Class (1-on-1 Mentoring)",
  privatePrice: "Mulai Rp 150.000 / sesi (90 menit)",
  privateDetails:
    "- Fokus penuh 1 mahasiswa bersama tutor pilihan\n- Jadwal fleksibel (online via Zoom/GMeet atau tatap muka)\n- Boleh request materi spesifik: Termodinamika, NME, OTK, Peristiwa Perpindahan, hingga Kinetika Reaksi\n- Termasuk ringkasan catatan PDF & sesi tanya jawab konsep (bukan joki)",
  groupTitle: "Group Class (2–5 Mahasiswa)",
  groupPrice: "Mulai Rp 75.000 / orang / sesi (120 menit)",
  groupDetails:
    "- Cocok untuk belajar bareng teman sekelas menjelang kuis, UTS, atau UAS\n- Diskusi interaktif & bedah bank soal tahun sebelumnya\n- Biaya lebih hemat per mahasiswa dengan kualitas bimbingan yang tetap fokus\n- Tersedia paket 4x pertemuan untuk 1 mata kuliah",
  technicalNotes:
    "Semua kelas Private & Group berfokus pada pemahaman konsep, penurunan rumus, dan latihan soal secara mandiri. CELC tidak melayani joki tugas, kuis, maupun ujian.",
  faqs: [
    {
      q: "Apakah bisa memilih jadwal sendiri untuk Private Class?",
      a: "Bisa! Kamu dapat mengajukan minimal 2 alternatif jadwal melalui WhatsApp Admin, lalu kami sesuaikan dengan ketersediaan tutor.",
    },
    {
      q: "Berapa jumlah maksimal peserta dalam Group Class?",
      a: "Idealnya 2–5 mahasiswa agar setiap peserta tetap leluasa berdiskusi dan bertanya selama sesi berlangsung.",
    },
    {
      q: "Apakah CELC melayani jasa pengerjaan tugas / joki ujian?",
      a: "Tidak. CELC berkomitmen pada integritas akademik. Sesi mentoring dan Diskusi Anytime hanya untuk membimbing pemahaman konsep dan cara menyelesaikan soal.",
    },
    {
      q: "Apakah tersedia rekaman kelas jika diadakan secara online?",
      a: "Ya, peserta kelas online dapat meminta catatan PDF & tautan rekaman evaluasi yang bersifat privat untuk dipelajari ulang.",
    },
  ],
};

export const DEFAULT_FOUNDER_PROFILE: FounderProfileConfig = {
  name: "Dr. Ir. Hendra Wijaya",
  title: "Founder CELC · Akademisi & Peneliti Teknologi Membran",
  photoUrl: "/images/team-founder.svg",
  tagline: "Menjembatani teori Teknik Kimia di ruang kuliah dengan intuisi riset dan kebutuhan industri modern.",
  expertise: "Teknologi Membran, Termodinamika Terapan, Pemisahan Gas & Air",
  bio: "Berawal dari kecintaan terhadap bagaimana fenomena molekuler dapat diubah menjadi proses industri yang efisien dan berkelanjutan, CELC didirikan untuk menjadi ruang belajar Teknik Kimia yang hangat, sistematis, dan berintegritas tinggi.\n\nDengan pengalaman mengajar mata kuliah inti Teknik Kimia serta publikasi riset internasional di bidang Teknologi Membran, fokus utama CELC adalah membantu mahasiswa tidak sekadar menghafal rumus, melainkan memahami fisika proses di baliknya.",
  milestones: [
    {
      year: "2014",
      title: "Sarjana Teknik Kimia",
      detail: "Menyelesaikan studi S1 dengan predikat Cum Laude dan tugas akhir perancangan proses pemisahan berbasis membran.",
    },
    {
      year: "2017",
      title: "Magister & Asisten Dosen Senior",
      detail: "Mulai membimbing praktikum Operasi Teknik Kimia dan kelas persiapan Termodinamika untuk ratusan mahasiswa.",
    },
    {
      year: "2021",
      title: "Doktor Teknologi Membran & Publikasi Scopus Q1",
      detail: "Mengembangkan membran komposit selektif untuk pemurnian air dan pemisahan gas CO₂/CH₄ dengan publikasi di jurnal internasional bereputasi.",
    },
    {
      year: "2024",
      title: "Mendirikan CELC (Chemical Engineering Learning Center)",
      detail: "Menghadirkan ekosistem video pembelajaran, kelas intensif UTS/UAS, kurikulum terstruktur, dan publikasi ilmiah terbuka bagi mahasiswa Indonesia.",
    },
  ],
  teachingExperience: [
    "Termodinamika Teknik Kimia I & II (lebih dari 8 tahun)",
    "Neraca Massa & Energi & Pengantar Proses Kimia",
    "Operasi Teknik Kimia & Teknologi Pemisahan Membran",
    "Mentor Tugas Akhir, Skripsi, dan Kompetisi Desain Pabrik",
  ],
  researchFocus: [
    "Membran Polimer & Mixed-Matrix Membranes (MMM) untuk Pemisahan Gas",
    "Ultrafiltrasi & Nanofiltrasi untuk Pengolahan Air Limbah Industri",
    "Modifikasi Permukaan Membran Anti-Fouling Berbasis Nanomaterial",
    "Integrasi Proses Pemisahan Hemat Energi (Process Intensification)",
  ],
};

export const DEFAULT_ABOUT_US_CONFIG: AboutUsConfig = {
  intro:
    "CELC (Chemical Engineering Learning Center) adalah platform edukasi dan knowledge hub independen yang didedikasikan bagi mahasiswa Teknik Kimia di Indonesia. Kami memadukan video pembelajaran terstruktur, kelas intensif UTS/UAS, mentoring Private/Group, serta publikasi ilmiah dalam satu ekosistem akademik yang bersih dan nyaman.",
  vision:
    "Menjadi pusat pembelajaran Teknik Kimia terpercaya yang melahirkan insinyur muda berdaya nalar tajam, beretika akademik tinggi, dan siap berkontribusi di dunia riset maupun industri.",
  mission: [
    "Menyediakan materi pembelajaran Teknik Kimia yang sistematis dari Semester 1 hingga Semester 8 beserta silabus dan referensi terkurasi.",
    "Menjaga integritas akademik melalui pendampingan diskusi konsep yang sehat (anti-joki).",
    "Menghubungkan mahasiswa dengan wawasan riset nyata, khususnya Teknologi Membran dan tren industri proses.",
    "Membangun komunitas belajar kolaboratif yang suportif baik secara online maupun tatap muka.",
  ],
  logoMeaning: [
    {
      element: "Siluet Labu Erlenmeyer",
      meaning: "Melambangkan fondasi eksperimen, ketekunan laboratorium, dan semangat riset Teknik Kimia.",
    },
    {
      element: "Deep Crimson Red (#9E1B1B)",
      meaning: "Merepresentasikan ketegasan ilmiah, energi, keberanian berpikir kritis, dan identitas akademik yang kuat.",
    },
    {
      element: "Warm Amber (#F59E0B)",
      meaning: "Melambangkan pencerahan konsep, optimisme belajar, dan kualitas unggul karya mahasiswa.",
    },
    {
      element: "Charcoal & Paper Off-White",
      meaning: "Menghadirkan kesan editorial jurnal ilmiah yang bersih, tenang, dan fokus pada substansi ilmu.",
    },
  ],
};

function parseJsonSetting<T>(raw: string | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw) as Partial<T>;
    return { ...fallback, ...parsed };
  } catch {
    return fallback;
  }
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const rows = await prisma.setting.findMany();
  const map = new Map<string, string>(rows.map((r) => [r.key, r.value]));

  const bankInfo = parseJsonSetting<BankInfo>(map.get("BANK_INFO"), DEFAULT_BANK_INFO);
  const qrisUrl = map.get("QRIS_URL")?.trim() ?? "";
  const adminWa = map.get("ADMIN_WA")?.trim() || DEFAULT_ADMIN_WA;
  const adminEmail = map.get("ADMIN_EMAIL")?.trim() || DEFAULT_ADMIN_EMAIL;
  const memberWaGroupLink =
    map.get("MEMBER_WA_GROUP_LINK")?.trim() || DEFAULT_MEMBER_WA_GROUP_LINK;

  const rawMonthly = Number(map.get("MEMBERSHIP_MONTHLY_PRICE") ?? map.get("MEMBERSHIP_PRICE"));
  const membershipMonthlyPrice =
    Number.isFinite(rawMonthly) && rawMonthly > 0
      ? Math.round(rawMonthly)
      : DEFAULT_MEMBERSHIP_MONTHLY_PRICE;

  const rawSemester = Number(map.get("MEMBERSHIP_SEMESTER_PRICE"));
  const membershipSemesterPrice =
    Number.isFinite(rawSemester) && rawSemester > 0
      ? Math.round(rawSemester)
      : DEFAULT_MEMBERSHIP_SEMESTER_PRICE;

  const offlineClassGuide =
    map.get("OFFLINE_CLASS_GUIDE")?.trim() || DEFAULT_OFFLINE_CLASS_GUIDE;

  const privateClassConfig = parseJsonSetting<PrivateClassConfig>(
    map.get("PRIVATE_CLASS_CONFIG"),
    DEFAULT_PRIVATE_CLASS_CONFIG
  );

  const founderProfile = parseJsonSetting<FounderProfileConfig>(
    map.get("FOUNDER_PROFILE"),
    DEFAULT_FOUNDER_PROFILE
  );

  const aboutUsConfig = parseJsonSetting<AboutUsConfig>(
    map.get("ABOUT_US_CONFIG"),
    DEFAULT_ABOUT_US_CONFIG
  );

  return {
    bankInfo,
    qrisUrl,
    adminWa,
    adminEmail,
    memberWaGroupLink,
    membershipMonthlyPrice,
    membershipSemesterPrice,
    membershipPrice: membershipMonthlyPrice,
    offlineClassGuide,
    privateClassConfig,
    founderProfile,
    aboutUsConfig,
  };
}
