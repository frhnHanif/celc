import {
  PrismaClient,
  Role,
  PostStatus,
  PostCategory,
  ExamPeriod,
  TeamDivision,
  ProductCategory,
  GalleryMode,
} from "@prisma/client";
import bcrypt from "bcryptjs";
import {
  DEFAULT_BANK_INFO,
  DEFAULT_ADMIN_WA,
  DEFAULT_ADMIN_EMAIL,
  DEFAULT_MEMBER_WA_GROUP_LINK,
  DEFAULT_MEMBERSHIP_MONTHLY_PRICE,
  DEFAULT_MEMBERSHIP_SEMESTER_PRICE,
  DEFAULT_OFFLINE_CLASS_GUIDE,
  DEFAULT_PRIVATE_CLASS_CONFIG,
  DEFAULT_FOUNDER_PROFILE,
  DEFAULT_ABOUT_US_CONFIG,
} from "../src/lib/settings";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding CELC database...");

  // 1. Users (Superadmin, Tutors, Demo Students)
  const adminPassword = await bcrypt.hash("Admin123!", 10);
  const tutorPassword = await bcrypt.hash("Tutor123!", 10);
  const studentPassword = await bcrypt.hash("Student123!", 10);

  const superadmin = await prisma.user.upsert({
    where: { email: "superadmin@celc.id" },
    update: {},
    create: {
      name: "Dr. Ir. Hendra Wijaya",
      email: "superadmin@celc.id",
      phone: "6281234567890",
      password: adminPassword,
      role: Role.superadmin,
      avatarUrl: "/images/team-founder.svg",
      bio: "Founder CELC & Akademisi Teknologi Membran. Berpengalaman lebih dari 10 tahun membimbing riset proses industri dan kompetisi teknik kimia nasional.",
    },
  });

  const tutor1 = await prisma.user.upsert({
    where: { email: "tutor1@celc.id" },
    update: {},
    create: {
      name: "Nadia Kusuma, S.T., M.T.",
      email: "tutor1@celc.id",
      phone: "6281234567891",
      password: tutorPassword,
      role: Role.admin,
      avatarUrl: "/images/team-nadia.svg",
      bio: "Lead Tutor Neraca Massa & Energi dan Operasi Teknik Kimia. Fokus pada simulasi proses Aspen HYSYS dan desain kolom distilasi.",
    },
  });

  const tutor2 = await prisma.user.upsert({
    where: { email: "tutor2@celc.id" },
    update: {},
    create: {
      name: "Raka Pratama, S.T.",
      email: "tutor2@celc.id",
      phone: "6281234567892",
      password: tutorPassword,
      role: Role.admin,
      avatarUrl: "/images/team-raka.svg",
      bio: "Kurator Keilmuan & Tutor Peristiwa Perpindahan. Asisten laboratorium perpindahan panas & massa yang senang membedah soal-soal UTS/UAS menjadi intuisi fisik sederhana.",
    },
  });

  const nextSixMonths = new Date();
  nextSixMonths.setMonth(nextSixMonths.getMonth() + 6);

  await prisma.user.upsert({
    where: { email: "paid@celc.id" },
    update: { membershipExpiresAt: nextSixMonths },
    create: {
      name: "Alya Putri (Member Paid)",
      email: "paid@celc.id",
      phone: "6281298765432",
      password: studentPassword,
      role: Role.paid,
      membershipExpiresAt: nextSixMonths,
      bio: "Mahasiswa Teknik Kimia Angkatan 2024.",
    },
  });

  await prisma.user.upsert({
    where: { email: "free@celc.id" },
    update: {},
    create: {
      name: "Budi Santoso (Member Free)",
      email: "free@celc.id",
      phone: "6281312345678",
      password: studentPassword,
      role: Role.free,
      bio: "Mahasiswa Teknik Kimia Angkatan 2025.",
    },
  });

  // 2. Default Site Settings (all editable by Superadmin)
  const defaultSettings = [
    {
      key: "BANK_INFO",
      value: JSON.stringify(DEFAULT_BANK_INFO),
      description: "Informasi rekening bank tujuan transfer manual (JSON).",
    },
    {
      key: "QRIS_URL",
      value: "",
      description: "URL gambar QRIS statis untuk pembayaran.",
    },
    {
      key: "ADMIN_WA",
      value: DEFAULT_ADMIN_WA,
      description: "Nomor WhatsApp Admin untuk konfirmasi pembayaran & konsultasi (format 628xxx).",
    },
    {
      key: "ADMIN_EMAIL",
      value: DEFAULT_ADMIN_EMAIL,
      description: "Alamat Gmail Owner untuk penerimaan daftar peserta kelas offline UTS/UAS.",
    },
    {
      key: "MEMBER_WA_GROUP_LINK",
      value: DEFAULT_MEMBER_WA_GROUP_LINK,
      description: "Link invite grup WhatsApp khusus Member Paid (Diskusi Anytime).",
    },
    {
      key: "MEMBERSHIP_MONTHLY_PRICE",
      value: String(DEFAULT_MEMBERSHIP_MONTHLY_PRICE),
      description: "Harga langganan Member Paid per bulan (1 bulan) dalam Rupiah.",
    },
    {
      key: "MEMBERSHIP_SEMESTER_PRICE",
      value: String(DEFAULT_MEMBERSHIP_SEMESTER_PRICE),
      description: "Harga langganan Member Paid per semester (6 bulan) dalam Rupiah.",
    },
    {
      key: "MEMBERSHIP_PRICE",
      value: String(DEFAULT_MEMBERSHIP_MONTHLY_PRICE),
      description: "Alias kompatibilitas untuk harga membership bulanan.",
    },
    {
      key: "OFFLINE_CLASS_GUIDE",
      value: DEFAULT_OFFLINE_CLASS_GUIDE,
      description: "Ketentuan teknis pendaftaran kelas offline UTS/UAS.",
    },
    {
      key: "PRIVATE_CLASS_CONFIG",
      value: JSON.stringify(DEFAULT_PRIVATE_CLASS_CONFIG),
      description: "Konfigurasi harga, teknis, dan FAQ halaman Private & Group Class.",
    },
    {
      key: "FOUNDER_PROFILE",
      value: JSON.stringify(DEFAULT_FOUNDER_PROFILE),
      description: "Profil akademik, milestone, dan pengalaman Founder.",
    },
    {
      key: "ABOUT_US_CONFIG",
      value: JSON.stringify(DEFAULT_ABOUT_US_CONFIG),
      description: "Profil About Us, visi misi, dan makna visual logo CELC.",
    },
  ];

  for (const setting of defaultSettings) {
    await prisma.setting.upsert({
      where: { key: setting.key },
      update: {},
      create: setting,
    });
  }

  // 3. Categories
  const categoryData = [
    {
      name: "Termodinamika Teknik Kimia",
      slug: "termodinamika",
      description:
        "Hukum I & II Termodinamika, kesetimbangan fasa (VLE), fugacity, dan siklus daya proses.",
    },
    {
      name: "Neraca Massa & Energi",
      slug: "neraca-massa-energi",
      description:
        "Pondasi perhitungan proses: recycle, bypass, purge, reaksi kimia, dan entalpi.",
    },
    {
      name: "Operasi Teknik Kimia (OTK)",
      slug: "otk",
      description:
        "Distilasi McCabe-Thiele, absorpsi, ekstraksi cair-cair, filtrasi, dan pengeringan.",
    },
    {
      name: "Peristiwa Perpindahan",
      slug: "peristiwa-perpindahan",
      description:
        "Transport phenomena: neraca momentum, konduksi/konveksi panas, dan difusi massa.",
    },
  ];

  const categories: Record<string, string> = {};
  for (const cat of categoryData) {
    const saved = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
    categories[cat.slug] = saved.id;
  }

  // 4. Videos (mix of Free Public & Paid Unlisted IDs)
  const videosData = [
    {
      title: "Konsep Dasar Hukum I Termodinamika untuk Sistem Terbuka",
      slug: "hukum-1-termodinamika-sistem-terbuka",
      description:
        "Membahas neraca energi sistem alir tunak (steady-state flow), kerja poros, entalpi, dan contoh soal kompresor & turbin yang sering keluar di UTS.",
      youtubeId: "dQw4w9WgXcQ",
      categorySlug: "termodinamika",
      isPaid: false,
      order: 1,
    },
    {
      title: "Kupas Tuntas Persamaan Keadaan Peng-Robinson & Fugacity",
      slug: "persamaan-keadaan-peng-robinson-fugacity",
      description:
        "Materi eksklusif member: penurunan koefisien fugacity untuk gas nyata, faktor kompresibilitas Z, dan tips cepat menggunakan grafik Lee-Kesler.",
      youtubeId: "CELC_UNL001",
      categorySlug: "termodinamika",
      isPaid: true,
      order: 2,
    },
    {
      title: "Kesetimbangan Uap-Cair (VLE) Non-Ideal & Model NRTL",
      slug: "vle-non-ideal-model-nrtl",
      description:
        "Menghitung koefisien aktivitas larutan non-ideal, azeotrop, serta membuat kurva T-x-y dan P-x-y secara sistematis.",
      youtubeId: "CELC_UNL002",
      categorySlug: "termodinamika",
      isPaid: true,
      order: 3,
    },
    {
      title: "Strategi Degree of Freedom (DOF) Neraca Massa Multi-Unit",
      slug: "degree-of-freedom-neraca-massa-multi-unit",
      description:
        "Cara menentukan basis perhitungan yang paling efisien dan menganalisis DOF pada sistem mixer, splitter, reaktor, dan separator.",
      youtubeId: "aqz-KE-bpKQ",
      categorySlug: "neraca-massa-energi",
      isPaid: false,
      order: 1,
    },
    {
      title: "Latihan UAS: Sistem Recycle, Purge, dan Reaksi Berantai",
      slug: "uas-recycle-purge-reaksi-berantai",
      description:
        "Pembahasan lengkap 2 soal UAS klasik melibatkan konversi per-pass, konversi total, selektivitas, dan aliran purge untuk akumulasi inert.",
      youtubeId: "CELC_UNL003",
      categorySlug: "neraca-massa-energi",
      isPaid: true,
      order: 2,
    },
    {
      title: "Pengantar Desain Kolom Distilasi Metode McCabe-Thiele",
      slug: "pengantar-distilasi-mccabe-thiele",
      description:
        "Langkah demi langkah menggambar garis operasi seksi rectifying, stripping, q-line, dan menghitung jumlah tray teoritis minimum.",
      youtubeId: "ScMzIvxBSi4",
      categorySlug: "otk",
      isPaid: false,
      order: 1,
    },
    {
      title: "Optimasi Reflux Ratio & Studi Kasus Kolom Distilasi Biner",
      slug: "optimasi-reflux-ratio-distilasi-biner",
      description:
        "Memahami trade-off antara biaya kapital (jumlah stage) dan biaya operasi (utilitas kondensor-reboiler) beserta pembahasan soal desain OTK.",
      youtubeId: "CELC_UNL004",
      categorySlug: "otk",
      isPaid: true,
      order: 2,
    },
    {
      title: "Hukum Fourier & Analoginya dengan Rangkaian Listrik",
      slug: "hukum-fourier-perpindahan-panas-konduksi",
      description:
        "Konsep resistansi termal pada dinding datar, silinder berlapis (pipa berinsulasi), dan penentuan jari-jari kritis isolasi.",
      youtubeId: "jNQXAC9IVRw",
      categorySlug: "peristiwa-perpindahan",
      isPaid: false,
      order: 1,
    },
    {
      title: "Shell Balance Neraca Momentum Aliran Laminar dalam Pipa",
      slug: "shell-balance-neraca-momentum-aliran-laminar",
      description:
        "Penurunan profil tegangan geser, profil kecepatan parabolik Hagen-Poiseuille, dan kasus aliran fluida non-Newtonian Power Law.",
      youtubeId: "CELC_UNL005",
      categorySlug: "peristiwa-perpindahan",
      isPaid: true,
      order: 2,
    },
  ];

  for (const v of videosData) {
    await prisma.video.upsert({
      where: { slug: v.slug },
      update: {},
      create: {
        title: v.title,
        slug: v.slug,
        description: v.description,
        youtubeId: v.youtubeId,
        categoryId: categories[v.categorySlug],
        isPaid: v.isPaid,
        order: v.order,
      },
    });
  }

  // 5. Offline Classes (UTS/UAS with minQuota, syllabus, contactEmail & WA)
  const d1 = new Date();
  d1.setDate(d1.getDate() + 14);
  d1.setHours(9, 0, 0, 0);

  const d2 = new Date();
  d2.setDate(d2.getDate() + 21);
  d2.setHours(13, 0, 0, 0);

  const d3 = new Date();
  d3.setDate(d3.getDate() + 28);
  d3.setHours(9, 0, 0, 0);

  const classesData = [
    {
      title: "Intensif UTS Termodinamika Teknik Kimia II",
      slug: "intensif-uts-termodinamika-2",
      examPeriod: ExamPeriod.uts,
      description:
        "Kelas tatap muka intensif 4 jam (1x bayar untuk 1 kelas) membahas tuntas fugacity, VLE ideal & non-ideal, sifat residual, dan bank soal UTS 5 tahun terakhir.\n\n**Fasilitas Peserta:**\n- Modul cetak rumus & ringkasan tabel uap/Lee-Kesler\n- 12 paket latihan soal + pembahasan detail\n- Diskusi langsung bersama tutor di grup WhatsApp eksklusif\n- Coffee break & ruang kelas ber-AC",
      syllabus:
        "- Sesi 1: Sifat Residual & Faktor Kompresibilitas (EOS)\n- Sesi 2: Fugacity & Koefisien Fugacity Gas/Cair\n- Sesi 3: Kesetimbangan Uap-Cair (Raoult, Modified Raoult, Azeotrop)\n- Sesi 4: Bedah Soal UTS Asli 5 Tahun Terakhir",
      price: 85000,
      scheduleDate: d1,
      location: "Ruang Seminar Gedung Teknik Kimia Lt. 2, Kampus Utama",
      minQuota: 10,
      quota: 30,
      waGroupLink: "https://chat.whatsapp.com/CELC-Demo-Termo2",
      contactEmail: DEFAULT_ADMIN_EMAIL,
      contactWa: DEFAULT_ADMIN_WA,
      isActive: true,
    },
    {
      title: "Bootcamp UAS Neraca Massa & Energi: Dari Nol Sampai Siap Ujian",
      slug: "bootcamp-neraca-massa-energi",
      examPeriod: ExamPeriod.uas,
      description:
        "Workshop praktis selama 1 hari penuh untuk menguasai neraca massa dengan reaksi, sistem recycle/purge, serta neraca energi dengan panas reaksi.\n\n**Yang Akan Dipelajari:**\n- Strategi membaca PFD dan menyusun tabel aliran\n- Analisis DOF agar tidak salah langkah saat ujian\n- Neraca energi referensi standar & panas pembentukan\n- Simulasi live pengerjaan soal UAS berbatas waktu",
      syllabus:
        "- Sesi 1: PFD, Basis & Analisis DOF Multi-Unit\n- Sesi 2: Neraca Massa Reaksi, Recycle, Bypass & Purge\n- Sesi 3: Neraca Energi dengan Panas Reaksi & Adiabatic Flame Temp\n- Sesi 4: Try Out & Pembahasan Lengkap Soal UAS",
      price: 110000,
      scheduleDate: d2,
      location: "Coworking Space Academic Hub, Jl. Ganesha No. 42",
      minQuota: 8,
      quota: 25,
      waGroupLink: "https://chat.whatsapp.com/CELC-Demo-NME",
      contactEmail: DEFAULT_ADMIN_EMAIL,
      contactWa: DEFAULT_ADMIN_WA,
      isActive: true,
    },
    {
      title: "Klinik Desain Kolom Distilasi & Evaluasi Alat OTK (UAS)",
      slug: "klinik-desain-kolom-distilasi-otk",
      examPeriod: ExamPeriod.uas,
      description:
        "Sesi tatap muka eksklusif membahas perancangan kolom distilasi biner & multikomponen untuk persiapan tugas besar dan ujian akhir Operasi Teknik Kimia.\n\n**Topik Bahasan:**\n- McCabe-Thiele dengan kondisi umpan campuran (0 < q < 1)\n- Efisiensi Murphree dan penentuan diameter kolom\n- Studi kasus troubleshooting flooding & weeping",
      syllabus:
        "- Sesi 1: Kesetimbangan Biner & Konstruksi Garis Operasi\n- Sesi 2: Reflux Minimum, Total Reflux & Stage Teoritis\n- Sesi 3: Sizing Diameter Kolom & Pressure Drop\n- Sesi 4: Pembahasan Kasus Tugas Besar & Soal UAS OTK",
      price: 95000,
      scheduleDate: d3,
      location: "Ruang Diskusi B-204, Gedung Laboratorium Proses",
      minQuota: 8,
      quota: 20,
      waGroupLink: "https://chat.whatsapp.com/CELC-Demo-OTK",
      contactEmail: DEFAULT_ADMIN_EMAIL,
      contactWa: DEFAULT_ADMIN_WA,
      isActive: true,
    },
  ];

  for (const cls of classesData) {
    await prisma.offlineClass.upsert({
      where: { slug: cls.slug },
      update: {
        examPeriod: cls.examPeriod,
        minQuota: cls.minQuota,
        syllabus: cls.syllabus,
        contactEmail: cls.contactEmail,
        contactWa: cls.contactWa,
      },
      create: cls,
    });
  }

  // 6. Scientific Blog Posts (varied categories)
  const postsData = [
    {
      title: "Memahami Konsep Bilangan Tak Berdimensi: Reynolds, Prandtl, dan Nusselt",
      slug: "bilangan-tak-berdimensi-reynolds-prandtl-nusselt",
      category: PostCategory.chemical_engineering,
      authorId: tutor2.id,
      status: PostStatus.published,
      publishedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      content: `Dalam **Peristiwa Perpindahan** (*Transport Phenomena*), bilangan tak berdimensi bukan sekadar kumpulan variabel yang harus dihafal. Setiap bilangan mewakili **rasio antara dua mekanisme fisik** yang saling berkompetisi.

## 1. Bilangan Reynolds (Re)
Bilangan Reynolds mengukur perbandingan antara gaya inersia dan gaya viskos pada aliran fluida:

\`\`\`
Re = (ρ · v · D) / μ
\`\`\`

- **Re rendah (< 2100 pada pipa):** gaya viskos dominan sehingga aliran bergerak teratur (*laminar*).
- **Re tinggi (> 4000 pada pipa):** gaya inersia dominan sehingga terbentuk pusaran acak (*turbulen*).

## 2. Bilangan Prandtl (Pr)
Prandtl menghubungkan seberapa cepat momentum terdifusi dibandingkan panas:

\`\`\`
Pr = (Cp · μ) / k = ν / α
\`\`\`

## 3. Bilangan Nusselt (Nu)
Bilangan Nusselt menunjukkan efektivitas perpindahan panas konveksi relatif terhadap konduksi murni pada tebal lapisan fluida yang sama:

| Nilai Nu | Interpretasi Fisik |
| :--- | :--- |
| Nu = 1 | Perpindahan panas murni konduksi |
| Nu >> 1 | Konveksi sangat mendominasi (aliran turbulen / pencampuran kuat) |`,
    },
    {
      title: "Azeotrop dalam Distilasi: Mengapa Kolom Biasa Tidak Bisa Memurnikan Etanol 100%?",
      slug: "azeotrop-distilasi-etanol-air",
      category: PostCategory.general_research,
      authorId: tutor1.id,
      status: PostStatus.published,
      publishedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      content: `Ketika mencampurkan etanol dan air pada tekanan 1 atm, kita akan menemui titik **azeotrop minimum-boiling** pada komposisi sekitar **95.6% berat etanol**.

## Apa Itu Azeotrop?
Secara termodinamika, azeotrop adalah kondisi di mana komposisi fasa uap sama persis dengan komposisi fasa cairnya (\`y₁ = x₁\` dan \`α₁₂ = 1\`).

## Strategi Pemisahan Industri
1. **Distilasi Azeotropik** dengan *entrainer*
2. **Distilasi Ekstraktif** dengan pelarut berpendidihan tinggi
3. **Pressure-Swing Distillation** pada dua tekanan berbeda
4. **Molecular Sieve / Membran Pervaporasi** hemat energi`,
    },
    {
      title: "Panduan Praktis Analisis Degree of Freedom (DOF) Agar Bebas Buntu Saat Ujian NME",
      slug: "panduan-praktis-analisis-dof-neraca-massa",
      category: PostCategory.study_tips,
      authorId: superadmin.id,
      status: PostStatus.published,
      publishedAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000),
      content: `Kesalahan paling sering mahasiswa saat mengerjakan soal **Neraca Massa & Energi** bukan salah berhitung aritmetika, melainkan langsung menghitung tanpa mengecek **Degree of Freedom (DOF)**.

## Rumus Cepat DOF
\`\`\`
DOF = Jumlah variabel tak diketahui − Jumlah persamaan independen
\`\`\`

> Mulai perhitungan dari subsistem yang memiliki **DOF = 0**.`,
    },
    {
      title: "Persiapan Karir Process Engineer: Skill Teknis yang Dicari Industri Petrokimia & Energi",
      slug: "persiapan-karir-process-engineer-industri",
      category: PostCategory.career_professional,
      authorId: superadmin.id,
      status: PostStatus.published,
      publishedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
      content: `Menjadi **Process Engineer** di industri membutuhkan lebih dari sekadar nilai bagus di kelas. Perusahaan mencari kandidat yang mampu menerjemahkan PFD/P&ID, memahami keselamatan proses (*HAZOP*), dan terbiasa menggunakan perangkat simulasi seperti Aspen HYSYS atau Aspen Plus.

## 3 Langkah Memulai Sejak Kuliah
- Aktif membangun portofolio proyek desain pabrik dan simulasi proses
- Melatih kemampuan analisis data menggunakan Excel & Python dasar
- Mengikuti webinar keilmuan dan membaca studi kasus industri nyata.`,
    },
    {
      title: "Pengumuman: Pembukaan Kuota Kelas Persiapan UTS & UAS Semester Ini",
      slug: "pengumuman-pembukaan-kelas-uts-uas",
      category: PostCategory.announcement,
      authorId: tutor1.id,
      status: PostStatus.published,
      publishedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      content: `Halo rekan-rekan mahasiswa Teknik Kimia! Pendaftaran kelas tatap muka intensif persiapan UTS dan UAS telah dibuka.

Setiap kelas bersifat **1x bayar untuk 1 kelas** dan akan resmi berjalan apabila kuota minimum terpenuhi. Pastikan mencantumkan nomor WhatsApp aktif saat checkout agar koordinasi lebih lancar.`,
    },
    {
      title: "[Draft QC] Perhitungan NPSH untuk Mencegah Kavitasi pada Pompa Sentrifugal",
      slug: "draft-npsh-kavitasi-pompa-sentrifugal",
      category: PostCategory.chemical_engineering,
      authorId: tutor2.id,
      status: PostStatus.draft,
      publishedAt: null,
      content: `Artikel ini masih dalam tahap *Quality Control* oleh tim editor keilmuan CELC.`,
    },
  ];

  for (const post of postsData) {
    await prisma.post.upsert({
      where: { slug: post.slug },
      update: { category: post.category },
      create: post,
    });
  }

  // 7. Scopus-Indexed Publications (Teknologi Membran)
  const existingPubCount = await prisma.publication.count();
  if (existingPubCount === 0) {
    await prisma.publication.createMany({
      data: [
        {
          title:
            "High-Flux Mixed Matrix Ultrafiltration Membranes Modified with Functionalized Graphene Oxide for Industrial Textile Wastewater Treatment",
          authors: "H. Wijaya, N. Kusuma, R. Pratama",
          journal: "Journal of Membrane Science",
          year: 2025,
          quartile: "Q1",
          doi: "10.1016/j.memsci.2025.000001",
          externalUrl: "https://www.sciencedirect.com/journal/journal-of-membrane-science",
          abstract:
            "Pengembangan membran ultrafiltrasi Mixed Matrix berbasis graphene oxide terfungsionalisasi untuk meningkatkan permeabilitas air dan ketahanan anti-fouling pada limbah cair tekstil industri.",
          topic: "Teknologi Membran",
          isFeatured: true,
          order: 1,
        },
        {
          title:
            "Surface-Engineered Polymeric Hollow Fiber Membranes for Energy-Efficient CO₂/CH₄ Separation in Biogas Upgrading",
          authors: "H. Wijaya, A. Setiawan, M. Rahmawati",
          journal: "Separation and Purification Technology",
          year: 2024,
          quartile: "Q1",
          doi: "10.1016/j.seppur.2024.000002",
          externalUrl: "https://www.sciencedirect.com/journal/separation-and-purification-technology",
          abstract:
            "Evaluasi kinerja membran serat berongga hasil rekayasa permukaan untuk pemurnian biogas dengan selektivitas CO₂/CH₄ tinggi dan penurunan konsumsi energi proses.",
          topic: "Teknologi Membran",
          isFeatured: true,
          order: 2,
        },
        {
          title:
            "Recent Advances in Sustainable Biopolymer-Based Nanofiltration Membranes: A Critical Review on Fabrication and Scaling Challenges",
          authors: "H. Wijaya, D. Anggraini",
          journal: "Desalination and Water Treatment",
          year: 2023,
          quartile: "Q2",
          doi: "10.5004/dwt.2023.000003",
          externalUrl: "https://www.scopus.com/",
          abstract:
            "Tinjauan kritis mengenai potensi biopolimer ramah lingkungan sebagai material dasar membran nanofiltrasi serta tantangan fabrikasi skala industri.",
          topic: "Teknologi Membran",
          isFeatured: true,
          order: 3,
        },
      ],
    });
  }

  // 8. Team & Instructors (including Founder & Nurul as Team Creator)
  const existingTeamCount = await prisma.teamMember.count();
  if (existingTeamCount === 0) {
    await prisma.teamMember.createMany({
      data: [
        {
          name: "Dr. Ir. Hendra Wijaya",
          roleTitle: "Founder & Principal Academic Lead",
          division: TeamDivision.founder,
          photoUrl: "/images/team-founder.svg",
          expertise: "Teknologi Membran, Termodinamika Terapan, Pemisahan Gas & Air",
          bio: "Pendiri CELC dan peneliti aktif di bidang Teknologi Membran dengan berbagai publikasi internasional bereputasi Scopus.",
          order: 1,
          isVisible: true,
        },
        {
          name: "Nadia Kusuma, S.T., M.T.",
          roleTitle: "Lead Instructor — NME & OTK",
          division: TeamDivision.instructor,
          photoUrl: "/images/team-nadia.svg",
          expertise: "Neraca Massa & Energi, Distilasi, Simulasi Aspen HYSYS",
          bio: "Berpengalaman mendampingi mahasiswa menaklukkan mata kuliah inti NME dan perancangan alat Operasi Teknik Kimia dengan pendekatan sistematis dan visual.",
          order: 2,
          isVisible: true,
        },
        {
          name: "Raka Pratama, S.T.",
          roleTitle: "Instructor — Peristiwa Perpindahan & Kinetika",
          division: TeamDivision.instructor,
          photoUrl: "/images/team-raka.svg",
          expertise: "Transport Phenomena, Perpindahan Panas, Teknik Reaksi Kimia",
          bio: "Asisten laboratorium senior dan kurator konten keilmuan yang gemar menerjemahkan persamaan diferensial rumit menjadi intuisi fisik yang mudah diingat.",
          order: 3,
          isVisible: true,
        },
        {
          name: "Nurul Hidayah",
          roleTitle: "Team Creator & Visual Learning Designer",
          division: TeamDivision.creator,
          photoUrl: "/images/team-nurul.svg",
          expertise: "Desain Konten Edukasi, Produksi Video, Manajemen Komunitas",
          bio: "Di balik setiap modul visual, infografis keilmuan, dan pengalaman belajar yang rapi di CELC, Nurul berperan merancang materi agar nyaman dipelajari oleh mahasiswa lintas angkatan.",
          order: 4,
          isVisible: true,
        },
      ],
    });
  }

  // 9. Products (Our Product: Buku Hardfile & Merchandise CELC)
  const productsData = [
    {
      name: "Buku Hardfile: Ringkasan & Bank Soal Termodinamika Teknik Kimia",
      slug: "buku-hardfile-termodinamika-celc",
      category: ProductCategory.book,
      description:
        "Buku cetak eksklusif CELC berisi rangkuman rumus inti, panduan grafik Lee-Kesler, dan 60+ soal UTS/UAS lengkap dengan pembahasan langkah demi langkah.",
      price: 125000,
      imageUrl: "/images/prod-book.svg",
      variants: "Softcover, Hardcover",
      stock: 40,
      isActive: true,
      order: 1,
    },
    {
      name: "Jaket Varsity Eksklusif CELC Chemical Engineering",
      slug: "jaket-varsity-celc",
      category: ProductCategory.jacket,
      description:
        "Jaket varsity nyaman dengan bahan fleece tebal premium dan bordir identitas Chemical Engineering Learning Center di dada serta lengan.",
      price: 265000,
      imageUrl: "/images/prod-jacket.svg",
      variants: "S, M, L, XL, XXL",
      stock: 25,
      isActive: true,
      order: 2,
    },
    {
      name: "T-Shirt Edisi Lab & Proses CELC",
      slug: "tshirt-edisi-lab-celc",
      category: ProductCategory.tshirt,
      description:
        "Kaos santai berbahan Cotton Combed 24s adem dengan desain tipografi minimal bertema Teknik Kimia. Cocok untuk kuliah maupun diskusi santai.",
      price: 115000,
      imageUrl: "/images/prod-tshirt.svg",
      variants: "S, M, L, XL, XXL",
      stock: 50,
      isActive: true,
      order: 3,
    },
    {
      name: "Kaos Berkerah (Polo Shirt) CELC Official",
      slug: "kaos-berkerah-polo-celc",
      category: ProductCategory.polo,
      description:
        "Polo shirt formal-kasual berbahan Lacoste Pique berkualitas dengan bordir logo CELC warna Warm Amber dan potongan rapi.",
      price: 145000,
      imageUrl: "/images/prod-polo.svg",
      variants: "S, M, L, XL, XXL",
      stock: 30,
      isActive: true,
      order: 4,
    },
    {
      name: "Tumbler / Gelas Stainless Insulated CELC (500 ml)",
      slug: "tumbler-stainless-celc-500ml",
      category: ProductCategory.tumbler,
      description:
        "Tumbler vacuum-insulated stainless steel food grade yang mampu menjaga suhu minuman dingin/panas hingga 12 jam. Teman setia belajar di lab dan perpustakaan.",
      price: 95000,
      imageUrl: "/images/prod-tumbler.svg",
      variants: "Charcoal Black, Deep Crimson",
      stock: 35,
      isActive: true,
      order: 5,
    },
    {
      name: "Paket Souvenir Bundle CELC (Stiker, Pin & Bookmark)",
      slug: "paket-souvenir-bundle-celc",
      category: ProductCategory.souvenir,
      description:
        "Set souvenir menarik berisi 6 stiker vinyl tahan air bertema Teknik Kimia, pin enamel logo CELC, dan pembatas buku rumus cepat.",
      price: 45000,
      imageUrl: "/images/prod-souvenir.svg",
      variants: "Bundle A, Bundle B",
      stock: 80,
      isActive: true,
      order: 6,
    },
  ];

  for (const prod of productsData) {
    await prisma.product.upsert({
      where: { slug: prod.slug },
      update: {},
      create: prod,
    });
  }

  // 10. Testimonials (Editorial Wall of Love)
  const existingTestiCount = await prisma.testimonial.count();
  if (existingTestiCount === 0) {
    await prisma.testimonial.createMany({
      data: [
        {
          studentName: "Farhan Ramadhan",
          university: "Teknik Kimia · Angkatan 2023",
          programType: "Video Member",
          highlightResult: "Nilai Termo II: A",
          quote:
            "Penjelasan fugacity dan VLE di video member CELC bikin konsep yang tadinya abstrak jadi sangat masuk akal. Ditambah grup WA diskusinya super responsif!",
          rating: 5,
          isFeatured: true,
          isPublished: true,
          order: 1,
        },
        {
          studentName: "Siti Rahmawati",
          university: "Teknik Kimia · Angkatan 2024",
          programType: "Kelas UTS/UAS",
          highlightResult: "Lolos UTS dengan 92",
          quote:
            "Ikut kelas intensif UTS tatap muka benar-benar menyelamatkan semester 3 saya. Cara bedah soal dan urutan analisis DOF-nya rapi sekali.",
          rating: 5,
          isFeatured: true,
          isPublished: true,
          order: 2,
        },
        {
          studentName: "Dimas Aditya",
          university: "Teknik Kimia · Angkatan 2022",
          programType: "Private Class",
          highlightResult: "Tugas Besar OTK Tuntas",
          quote:
            "Private class bersama Kak Nadia membantu saya benar-benar paham merancang kolom distilasi McCabe-Thiele tanpa sekadar menyalin rumus. Bukan joki, tapi benar-benar mengajari.",
          rating: 5,
          isFeatured: true,
          isPublished: true,
          order: 3,
        },
        {
          studentName: "Intan Permata",
          university: "Teknik Kimia · Angkatan 2024",
          programType: "Video Member",
          highlightResult: "IPK Naik ke 3.82",
          quote:
            "Suka sekali dengan tampilan kurrikulum per semesternya yang runtut kayak SIX ITB. Tinggal klik mata kuliah, langsung kelihatan silabus dan video terkait.",
          rating: 5,
          isFeatured: true,
          isPublished: true,
          order: 4,
        },
        {
          studentName: "Reza Mahendra",
          university: "Teknik Kimia · Angkatan 2023",
          programType: "Produk CELC",
          highlightResult: "Buku Ringkas & Rapi",
          quote:
            "Buku hardfile Termodinamika CELC jadi pegangan wajib waktu belajar di perpus. Kertasnya tebal, rumus disusun sistematis, dan status pengiriman di dashboard jelas sampai Done!",
          rating: 5,
          isFeatured: true,
          isPublished: true,
          order: 5,
        },
        {
          studentName: "Nabila Azzahra",
          university: "Teknik Kimia · Angkatan 2025",
          programType: "Kelas UTS/UAS",
          highlightResult: "Siap Hadapi UAS NME",
          quote:
            "Suasana kelas offline-nya hidup dan tidak kaku. Pertanyaan sesederhana apa pun selalu dijawab sampai paham secara fisik.",
          rating: 5,
          isFeatured: false,
          isPublished: true,
          order: 6,
        },
      ],
    });
  }

  // 11. Curriculum Courses (modeled after six.itb.ac.id/pub/kur2024/130)
  const coursesData = [
    {
      code: "TK1101",
      name: "Pengantar Teknik Kimia",
      slug: "tk1101-pengantar-teknik-kimia",
      semester: 1,
      credits: 2,
      isElective: false,
      summary:
        "Gambaran menyeluruh profesi insinyur kimia, etika akademik, pengenalan diagram alir proses (PFD), dan satuan teknik.",
      syllabus:
        "1. Peran Insinyur Kimia di Industri & Keberlanjutan\n2. Dimensi, Satuan, dan Konversi Sistem SI/British\n3. Pengenalan Proses Industri Kimia & PFD Dasar\n4. Studi Kasus Keselamatan & Etika Profesi",
      cpmk:
        "CPMK-1: Menjelaskan ruang lingkup keilmuan dan karier Teknik Kimia.\nCPMK-2: Mengonversi satuan teknik dan membaca diagram alir proses sederhana.",
      references:
        "- Himmelblau, D. M., & Riggs, J. B. Basic Principles and Calculations in Chemical Engineering.\n- Felder, R. M., & Rousseau, R. W. Elementary Principles of Chemical Processes.",
      ebooks: "Modul Pengantar CELC (PDF) · OpenStax Chemistry Reference",
      categorySlug: "neraca-massa-energi",
      order: 1,
    },
    {
      code: "TK1201",
      name: "Kimia Fisika untuk Teknik Kimia",
      slug: "tk1201-kimia-fisika",
      semester: 2,
      credits: 3,
      isElective: false,
      summary:
        "Memahami sifat gas ideal/nyata, kinetika kimia dasar, kesetimbangan kimia, dan prinsip fasa larutan.",
      syllabus:
        "1. Sifat Gas & Persamaan Keadaan Dasar\n2. Hukum Pertama & Entalpi Reaksi\n3. Spontanitas, Entropi, & Energi Gibbs\n4. Kesetimbangan Fasa & Kimia Dasar",
      cpmk:
        "CPMK-1: Menganalisis perubahan energi dan kesetimbangan pada sistem kimia.\nCPMK-2: Menghubungkan data sifat fisis dengan model larutan ideal.",
      references: "- Atkins, P., & de Paula, J. Atkins' Physical Chemistry.",
      ebooks: "Ringkasan Kimia Fisika CELC (tersedia di materi belajar)",
      categorySlug: "termodinamika",
      order: 1,
    },
    {
      code: "TK2101",
      name: "Neraca Massa & Energi",
      slug: "tk2101-neraca-massa-energi",
      semester: 3,
      credits: 4,
      isElective: false,
      summary:
        "Fondasi utama perhitungan proses industri: neraca massa non-reaktif & reaktif, sistem recycle/bypass/purge, dan neraca energi.",
      syllabus:
        "1. Diagram Alir & Strategi Degree of Freedom (DOF)\n2. Neraca Massa Sistem Multi-Unit Non-Reaktif\n3. Neraca Massa dengan Reaksi Kimia, Recycle & Purge\n4. Neraca Energi Sistem Terbuka & Panas Reaksi",
      cpmk:
        "CPMK-1: Menyusun tabel aliran dan analisis DOF secara benar.\nCPMK-2: Menyelesaikan perhitungan neraca massa dan energi pabrik kimia.",
      references:
        "- Felder, R. M., Rousseau, R. W., & Bullard, L. G. Elementary Principles of Chemical Processes (4th Ed).\n- Himmelblau, D. M., & Riggs, J. B.",
      ebooks: "Bank Soal & Pembahasan NME CELC",
      categorySlug: "neraca-massa-energi",
      order: 1,
    },
    {
      code: "TK2201",
      name: "Termodinamika Teknik Kimia I & II",
      slug: "tk2201-termodinamika-teknik-kimia",
      semester: 4,
      credits: 3,
      isElective: false,
      summary:
        "Hukum I & II Termodinamika, sifat residual fluida nyata, fugacity, koefisien aktivitas, dan kesetimbangan uap-cair (VLE).",
      syllabus:
        "1. Hukum I & II untuk Sistem Tertutup dan Terbuka\n2. Persamaan Keadaan (EOS) & Sifat Residual\n3. Fugacity & Model Koefisien Aktivitas (Margules, NRTL, UNIQUAC)\n4. Kesetimbangan Uap-Cair (VLE) & Azeotrop\n5. Siklus Daya, Refrigerasi, dan Liquefaction",
      cpmk:
        "CPMK-1: Menghitung kerja, kalor, dan efisiensi termodinamika sistem proses.\nCPMK-2: Memodelkan VLE ideal maupun non-ideal untuk perancangan pemisahan.",
      references:
        "- Smith, J. M., Van Ness, H. C., Abbott, M. M., & Swihart, M. T. Introduction to Chemical Engineering Thermodynamics.\n- Sandler, S. I. Chemical, Biochemical, and Engineering Thermodynamics.",
      ebooks: "Buku Hardfile Termodinamika CELC & Tabel Uap Referensi",
      categorySlug: "termodinamika",
      order: 1,
    },
    {
      code: "TK2202",
      name: "Peristiwa Perpindahan (Transport Phenomena)",
      slug: "tk2202-peristiwa-perpindahan",
      semester: 4,
      credits: 3,
      isElective: false,
      summary:
        "Analisis terpadu perpindahan momentum, panas, dan massa menggunakan pendekatan shell balance serta persamaan perubahan.",
      syllabus:
        "1. Neraca Momentum Shell Balance & Aliran Laminar\n2. Hukum Fourier & Konduksi Panas 1D/Silinder\n3. Konveksi Panas & Bilangan Tak Berdimensi (Re, Pr, Nu)\n4. Hukum Fick & Difusi Massa Tunak",
      cpmk:
        "CPMK-1: Menurunkan profil kecepatan, temperatur, dan konsentrasi dari shell balance.\nCPMK-2: Menggunakan analogi bilangan tak berdimensi untuk kasus perpindahan industri.",
      references:
        "- Bird, R. B., Stewart, W. E., & Lightfoot, E. N. Transport Phenomena.\n- Welty, J., Rorrer, G. L., & Foster, D. G.",
      ebooks: "Panduan Bilangan Tak Berdimensi & Ringkasan Shell Balance",
      categorySlug: "peristiwa-perpindahan",
      order: 2,
    },
    {
      code: "TK3101",
      name: "Operasi Teknik Kimia: Pemisahan Bertingkat",
      slug: "tk3101-otk-pemisahan-bertingkat",
      semester: 5,
      credits: 3,
      isElective: false,
      summary:
        "Prinsip perancangan alat pemisahan industri meliputi distilasi McCabe-Thiele, absorpsi gas, stripping, dan ekstraksi cair-cair.",
      syllabus:
        "1. Distilasi Biner & Metode McCabe-Thiele\n2. Optimasi Reflux Ratio & Efisiensi Tray\n3. Absorpsi & Stripping Gas dalam Kolom Packing\n4. Ekstraksi Cair-Cair & Diagram Segitiga",
      cpmk:
        "CPMK-1: Menentukan jumlah stage teoritis dan diameter kolom distilasi.\nCPMK-2: Mengevaluasi efisiensi alat pemisahan massa.",
      references:
        "- Geankoplis, C. J. Transport Processes and Separation Process Principles.\n- Seader, J. D., Henley, E. J., & Roper, D. K. Separation Process Principles.",
      ebooks: "Lembar Kerja Desain Kolom Distilasi CELC",
      categorySlug: "otk",
      order: 1,
    },
    {
      code: "TK3201",
      name: "Teknik Reaksi Kimia & Desain Reaktor",
      slug: "tk3201-teknik-reaksi-kimia",
      semester: 6,
      credits: 3,
      isElective: false,
      summary:
        "Kinetika reaksi homogen/katalitik serta perancangan reaktor Batch, CSTR, dan PFR isotermal maupun non-isotermal.",
      syllabus:
        "1. Hukum Laju Reaksi & Stoikiometri\n2. Desain Reaktor Ideal (Batch, CSTR, PFR)\n3. Reaksi Seri-Paralel & Selektivitas\n4. Pengantar Reaksi Katalitik Heterogen & Deaktivasi",
      cpmk:
        "CPMK-1: Menentukan persamaan laju reaksi dari data eksperimen.\nCPMK-2: Merancang volume reaktor dan memilih konfigurasi optimal.",
      references:
        "- Fogler, H. S. Elements of Chemical Reaction Engineering.\n- Levenspiel, O. Chemical Reaction Engineering.",
      ebooks: "Catatan Ringkas Desain Reaktor CELC",
      categorySlug: null,
      order: 1,
    },
    {
      code: "TK4101",
      name: "Perancangan Pabrik Kimia (Plant Design)",
      slug: "tk4101-perancangan-pabrik-kimia",
      semester: 7,
      credits: 4,
      isElective: false,
      summary:
        "Integrasi seluruh ilmu Teknik Kimia untuk menyusun pra-rancangan pabrik kimia yang aman, layak secara ekonomi, dan berkelanjutan.",
      syllabus:
        "1. Pemilihan Proses, Lokasi & Kapasitas Pabrik\n2. Simulasi Neraca Massa-Energi & P&ID Lengkap\n3. Utilitas, Pengolahan Limbah & Keselamatan Proses (HAZOP)\n4. Analisis Kelayakan Ekonomi (CAPEX, OPEX, NPV, IRR)",
      cpmk:
        "CPMK-1: Mengintegrasikan desain alat proses ke dalam alur pabrik utuh.\nCPMK-2: Menyusun evaluasi kelayakan ekonomi dan aspek K3 pabrik.",
      references:
        "- Towler, G., & Sinnott, R. Chemical Engineering Design.\n- Turton, R., et al. Analysis, Synthesis, and Design of Chemical Processes.",
      ebooks: "Template Checklist Pra-Rancangan Pabrik CELC",
      categorySlug: "otk",
      order: 1,
    },
    {
      code: "TK4290",
      name: "Tugas Akhir / Skripsi Teknik Kimia",
      slug: "tk4290-tugas-akhir-skripsi",
      semester: 8,
      credits: 4,
      isElective: false,
      summary:
        "Penelitian mandiri laboratorium, simulasi, atau kajian desain proses di bawah bimbingan dosen hingga publikasi ilmiah.",
      syllabus:
        "1. Studi Literatur Jurnal Internasional (Scopus)\n2. Penyusunan Metodologi & Validasi Eksperimen/Simulasi\n3. Analisis Data & Pembahasan Ilmiah\n4. Penulisan Laporan & Sidang Akhir",
      cpmk:
        "CPMK-1: Melaksanakan riset teknik kimia secara sistematis dan beretika.\nCPMK-2: Menyajikan hasil penelitian dalam format tulisan ilmiah standar.",
      references:
        "- Pedoman Penulisan Ilmiah Jurusan & Artikel Jurnal Terkini (ScienceDirect / Scopus).",
      ebooks: "Panduan Pencarian Literatur & Sitasi (Mendeley/Zotero)",
      categorySlug: null,
      order: 1,
    },
    {
      code: "TK4011",
      name: "Teknologi Pemisahan Membran",
      slug: "tk4011-teknologi-pemisahan-membran",
      semester: 0,
      credits: 3,
      isElective: true,
      summary:
        "Mata kuliah pilihan unggulan CELC: dasar mikrofiltrasi, ultrafiltrasi, nanofiltrasi, reverse osmosis, hingga pemisahan gas berbasis membran.",
      syllabus:
        "1. Klasifikasi & Karakterisasi Morfologi Membran\n2. Mekanisme Transpor (Solution-Diffusion & Pore-Flow)\n3. Fenomena Polarization & Fouling serta Mitigasinya\n4. Aplikasi Industri Pengolahan Air & Gas CO₂/CH₄",
      cpmk:
        "CPMK-1: Memahami prinsip kerja dan parameter fluks/selektivitas membran.\nCPMK-2: Mengevaluasi pemilihan modul membran untuk proses industri berkelanjutan.",
      references:
        "- Baker, R. W. Membrane Technology and Applications.\n- Mulder, M. Basic Principles of Membrane Technology.",
      ebooks: "Kumpulan Paper Scopus Teknologi Membran CELC (lihat halaman /blog?tab=scopus)",
      categorySlug: "otk",
      order: 1,
    },
  ];

  for (const c of coursesData) {
    const { categorySlug, ...rest } = c;
    await prisma.course.upsert({
      where: { code: c.code },
      update: {},
      create: {
        ...rest,
        categoryId: categorySlug ? (categories[categorySlug] ?? null) : null,
      },
    });
  }

  // 12. Gallery Items (Dokumentasi Mengajar Online & Offline)
  const existingGalleryCount = await prisma.galleryItem.count();
  if (existingGalleryCount === 0) {
    await prisma.galleryItem.createMany({
      data: [
        {
          title: "Kelas Intensif UTS Termodinamika",
          caption: "Sesi pembahasan soal dan diskusi konsep fugacity bersama 28 peserta tatap muka.",
          imageUrl: "/images/gallery-offline-1.svg",
          mode: GalleryMode.offline,
          takenAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000),
          order: 1,
          isVisible: true,
        },
        {
          title: "Klinik Desain Kolom Distilasi OTK",
          caption: "Workshop praktik menggambar McCabe-Thiele dan evaluasi sizing kolom di ruang diskusi.",
          imageUrl: "/images/gallery-offline-2.svg",
          mode: GalleryMode.offline,
          takenAt: new Date(Date.now() - 40 * 24 * 60 * 60 * 1000),
          order: 2,
          isVisible: true,
        },
        {
          title: "Live Mentoring Neraca Massa & Energi",
          caption: "Pendampingan online interaktif bersama mahasiswa lintas universitas menjelang UAS.",
          imageUrl: "/images/gallery-online-1.svg",
          mode: GalleryMode.online,
          takenAt: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000),
          order: 3,
          isVisible: true,
        },
        {
          title: "Webinar Riset Teknologi Membran",
          caption: "Pengenalan dunia riset membran untuk persiapan Tugas Akhir dan publikasi Scopus.",
          imageUrl: "/images/gallery-online-2.svg",
          mode: GalleryMode.online,
          takenAt: new Date(Date.now() - 50 * 24 * 60 * 60 * 1000),
          order: 4,
          isVisible: true,
        },
      ],
    });
  }

  console.log("CELC seed completed successfully!");
  console.log("Accounts:");
  console.log("  Superadmin : superadmin@celc.id / Admin123!");
  console.log("  Tutor 1    : tutor1@celc.id / Tutor123!");
  console.log("  Tutor 2    : tutor2@celc.id / Tutor123!");
  console.log("  Paid Demo  : paid@celc.id / Student123!");
  console.log("  Free Demo  : free@celc.id / Student123!");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
