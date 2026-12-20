import Link from "next/link";
import {
  ArrowRight,
  PlayCircle,
  Calendar,
  MapPin,
  BookOpen,
  Users,
  FlaskConical,
  Sparkles,
  Crown,
  Star,
  ShoppingBag,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, canAccessPaidContent } from "@/lib/auth-helpers";
import { getSafeCatalogVideos } from "@/lib/videos";
import { getSiteSettings } from "@/lib/settings";
import { EXAM_PERIOD_LABELS, POST_CATEGORY_LABELS } from "@/lib/constants";
import { formatDate, formatRupiah, stripMarkdown } from "@/lib/utils";
import { PublicShell } from "@/components/layout/public-shell";
import { VideoCard } from "@/components/videos/video-card";
import { MembershipPlanSelector } from "@/components/checkout/membership-plan-selector";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SmartImage } from "@/components/ui/smart-image";
import { Card } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [
    user,
    settings,
    videoCount,
    classCount,
    postCount,
    courseCount,
    featuredVideos,
    upcomingClasses,
    latestPosts,
    featuredTestimonials,
    featuredProducts,
  ] = await Promise.all([
    getCurrentUser(),
    getSiteSettings(),
    prisma.video.count(),
    prisma.offlineClass.count({ where: { isActive: true } }),
    prisma.post.count({ where: { status: "published" } }),
    prisma.course.count({ where: { isActive: true } }),
    getSafeCatalogVideos({ take: 6, viewer: null }),
    prisma.offlineClass.findMany({
      where: { isActive: true },
      orderBy: { scheduleDate: "asc" },
      take: 3,
      include: { _count: { select: { registrations: true } } },
    }),
    prisma.post.findMany({
      where: { status: "published" },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      take: 3,
      include: { author: { select: { name: true, role: true } } },
    }),
    prisma.testimonial.findMany({
      where: { isPublished: true, isFeatured: true },
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
      take: 3,
    }),
    prisma.product.findMany({
      where: { isActive: true },
      orderBy: [{ order: "asc" }],
      take: 3,
    }),
  ]);

  const isPaid = canAccessPaidContent(user?.role, user?.membershipExpiresAt);
  const videos =
    user && isPaid
      ? await getSafeCatalogVideos({
          take: 6,
          viewer: { role: user.role, membershipExpiresAt: user.membershipExpiresAt },
        })
      : featuredVideos;

  return (
    <PublicShell>
      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 pt-6 pb-16">
        <div className="relative overflow-hidden rounded-3xl border border-celc-border bg-white p-8 sm:p-12 lg:p-16 shadow-[0_8px_40px_rgba(0,0,0,0.04)]">
          <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-celc-primary/5 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-celc-accent/10 blur-3xl" />

          <div className="relative z-10 max-w-3xl">
            <Badge variant="offline" className="mb-5 px-3 py-1">
              <Sparkles className="h-3.5 w-3.5" />
              Chemical Engineering Learning Center
            </Badge>

            <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight text-celc-dark leading-[1.1]">
              Kuasai Konsep <span className="text-celc-primary">Teknik Kimia</span> dengan
              Pendekatan Editorial & Terstruktur.
            </h1>

            <p className="mt-6 text-base sm:text-lg text-celc-muted leading-relaxed max-w-2xl">
              Video tutorial terkurasi, kelas intensif UTS/UAS, mentoring Private & Group,
              kurikulum sistematis Semester 1–8 ala SIX ITB, publikasi Scopus, hingga buku & merch
              resmi CELC.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Button size="lg" className="rounded-full px-7" asChild>
                <Link href="/videos">
                  <PlayCircle className="h-5 w-5" />
                  Mulai Belajar Gratis
                </Link>
              </Button>
              <Button variant="outline" size="lg" className="rounded-full px-7" asChild>
                <Link href="/curriculum">
                  <BookOpen className="h-4 w-4 text-celc-primary" />
                  Lihat Kurikulum & Silabus
                </Link>
              </Button>
            </div>
          </div>

          {/* Stats Strip */}
          <div className="relative z-10 mt-12 grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-celc-border pt-8">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                <PlayCircle className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-extrabold text-celc-dark">{videoCount}+</p>
                <p className="text-xs font-medium text-celc-muted">Video Tutorial</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-celc-primary-light text-celc-primary">
                <Calendar className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-extrabold text-celc-dark">{classCount}</p>
                <p className="text-xs font-medium text-celc-muted">Kelas UTS/UAS</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-celc-accent-light text-amber-800">
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-extrabold text-celc-dark">{courseCount}</p>
                <p className="text-xs font-medium text-celc-muted">Mata Kuliah & Silabus</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-zinc-100 text-celc-dark">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-extrabold text-celc-dark">{postCount}</p>
                <p className="text-xs font-medium text-celc-muted">Artikel Keilmuan</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Video Modules */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-12">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-celc-primary mb-2">
              Katalog Materi
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-celc-dark">
              Video Tutorial Unggulan
            </h2>
          </div>
          <Button variant="outline" className="self-start sm:self-auto" asChild>
            <Link href="/videos">
              Lihat Semua Video <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {videos.map((video) => (
            <VideoCard key={video.id} video={video} />
          ))}
        </div>
      </section>

      {/* Upcoming Offline Classes */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-12">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-celc-primary mb-2">
              Periode UTS & UAS
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-celc-dark">
              Kelas Intensif Offline Terdekat
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" asChild>
              <Link href="/private-class">Private & Group Class</Link>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link href="/classes">
                Semua Jadwal <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {upcomingClasses.map((cls) => {
            const filled = cls._count.registrations;
            const remaining = Math.max(0, cls.quota - filled);
            const minReached = filled >= cls.minQuota;
            const pct = Math.min(100, Math.round((filled / Math.max(1, cls.quota)) * 100));
            return (
              <Card
                key={cls.id}
                className="flex flex-col justify-between p-6 transition-all hover:-translate-y-0.5 hover:shadow-md hover:border-zinc-300"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <Badge variant="offline">
                      {EXAM_PERIOD_LABELS[cls.examPeriod] ?? "Kelas Offline"}
                    </Badge>
                    <Badge variant={remaining === 0 ? "danger" : minReached ? "success" : "warning"}>
                      {remaining === 0 ? "Penuh" : minReached ? "Siap Dibuka" : `Min. ${cls.minQuota}`}
                    </Badge>
                  </div>
                  <h3 className="text-lg font-bold text-celc-dark leading-snug mb-3">
                    {cls.title}
                  </h3>
                  <div className="space-y-2 text-sm text-celc-muted mb-5">
                    <p className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-celc-primary shrink-0" />
                      {formatDate(cls.scheduleDate, true)}
                    </p>
                    <p className="flex items-start gap-2">
                      <MapPin className="h-4 w-4 text-celc-primary shrink-0 mt-0.5" />
                      <span className="line-clamp-2">{cls.location}</span>
                    </p>
                  </div>
                  <div className="mb-5">
                    <div className="flex justify-between text-xs text-celc-muted mb-1.5">
                      <span>Terisi {filled}/{cls.quota}</span>
                      <span>{pct}%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-zinc-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-celc-primary transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-celc-border pt-4">
                  <div>
                    <p className="text-[11px] font-medium text-celc-muted">1x Bayar / Kelas</p>
                    <p className="text-lg font-extrabold text-celc-dark">{formatRupiah(cls.price)}</p>
                  </div>
                  <Button size="sm" asChild>
                    <Link href={`/classes/${cls.slug}`}>Detail Kelas</Link>
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Membership Monthly & Semester Section */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-12">
        <div className="relative overflow-hidden rounded-3xl bg-celc-dark p-8 sm:p-12 text-white space-y-8">
          <div className="pointer-events-none absolute right-0 top-0 h-80 w-80 rounded-full bg-celc-primary/30 blur-3xl" />
          <div className="relative z-10 max-w-2xl space-y-3">
            <Badge className="bg-celc-accent text-celc-dark border-0">
              <Crown className="h-3.5 w-3.5" />
              CELC Paid Membership
            </Badge>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
              Pilih Langganan Bulanan atau Per-Semester Sesuai Kebutuhanmu
            </h2>
            <p className="text-sm sm:text-base text-zinc-300">
              Akses penuh video eksklusif & tombol bergabung ke Grup WhatsApp Member Paid untuk
              Diskusi Anytime bersama tutor.
            </p>
          </div>

          <div className="relative z-10">
            {isPaid ? (
              <div className="flex flex-wrap gap-3">
                <Button variant="accent" size="lg" asChild>
                  <Link href="/dashboard">Buka Dashboard & Grup WA Member</Link>
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  className="border-white/20 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                  asChild
                >
                  <Link href="/videos">Tonton Materi Paid</Link>
                </Button>
              </div>
            ) : (
              <MembershipPlanSelector
                monthlyPrice={settings.membershipMonthlyPrice}
                semesterPrice={settings.membershipSemesterPrice}
                isAuthenticated={Boolean(user)}
                callbackUrl="/dashboard"
                dark
              />
            )}
          </div>
        </div>
      </section>

      {/* Our Product Preview */}
      {featuredProducts.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 sm:px-6 py-12">
          <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-celc-primary mb-2">
                Our Product
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-celc-dark">
                Buku Hardfile & Merchandise CELC
              </h2>
            </div>
            <Button variant="outline" asChild className="self-start sm:self-auto">
              <Link href="/products">
                <ShoppingBag className="h-4 w-4" /> Lihat Semua Produk
              </Link>
            </Button>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {featuredProducts.map((p) => (
              <Link key={p.id} href="/products" className="group block">
                <Card className="overflow-hidden h-full hover:shadow-md transition-all">
                  {p.imageUrl && (
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-100">
                      <SmartImage
                        src={p.imageUrl}
                        alt={p.name}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="p-5">
                    <h3 className="font-bold text-celc-dark group-hover:text-celc-primary line-clamp-2">
                      {p.name}
                    </h3>
                    <p className="mt-2 font-extrabold text-celc-primary">
                      {formatRupiah(p.price)}
                    </p>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Testimonials */}
      {featuredTestimonials.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 sm:px-6 py-12">
          <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-celc-primary mb-2">
                Testimoni Mahasiswa
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-celc-dark">
                Cerita & Hasil Nyata Peserta CELC
              </h2>
            </div>
            <Button variant="outline" asChild className="self-start sm:self-auto">
              <Link href="/testimonials">
                Lihat Semua Testimoni <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {featuredTestimonials.map((t) => (
              <Card key={t.id} className="p-6 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex gap-0.5 text-celc-accent">
                      {Array.from({ length: Math.min(5, Math.max(1, t.rating)) }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-celc-accent" />
                      ))}
                    </div>
                    {t.highlightResult && (
                      <Badge variant="free" className="text-[10px]">
                        {t.highlightResult}
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-zinc-700 leading-relaxed">“{t.quote}”</p>
                </div>
                <div className="border-t border-celc-border pt-3">
                  <p className="text-sm font-bold text-celc-dark">{t.studentName}</p>
                  <p className="text-xs text-celc-muted">{t.university}</p>
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Latest Scientific Articles */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-12">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-celc-primary mb-2">
              Scientific Knowledge Hub
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-celc-dark">
              Artikel Keilmuan & Riset Terbaru
            </h2>
          </div>
          <Button variant="outline" className="self-start sm:self-auto" asChild>
            <Link href="/blog">
              Baca Semua Artikel <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {latestPosts.map((post) => (
            <Link key={post.id} href={`/blog/${post.slug}`} className="group block h-full">
              <Card className="flex h-full flex-col justify-between p-6 transition-all hover:-translate-y-0.5 hover:shadow-md hover:border-zinc-300">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-celc-muted mb-3">
                    <Badge variant="offline" className="text-[10px]">
                      {POST_CATEGORY_LABELS[post.category] ?? "Artikel"}
                    </Badge>
                    <span className="inline-flex items-center gap-1">
                      <FlaskConical className="h-3.5 w-3.5 text-celc-primary" />
                      {formatDate(post.publishedAt ?? post.createdAt)}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-celc-dark leading-snug group-hover:text-celc-primary transition-colors mb-2.5 line-clamp-2">
                    {post.title}
                  </h3>
                  <p className="text-sm text-celc-muted leading-relaxed line-clamp-3">
                    {stripMarkdown(post.content, 140)}
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-celc-border flex items-center justify-between text-xs">
                  <span className="font-semibold text-celc-dark">{post.author.name}</span>
                  <span className="font-semibold text-celc-primary group-hover:translate-x-0.5 transition-transform">
                    Baca →
                  </span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </PublicShell>
  );
}
