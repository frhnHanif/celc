import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Lock,
  Play,
  CheckCircle2,
  Crown,
  ListVideo,
  MessageCircle,
  ShieldAlert,
} from "lucide-react";
import { getCurrentUser, canAccessPaidContent } from "@/lib/auth-helpers";
import { getVideoDetails, getCategoryPlaylist } from "@/lib/videos";
import { getSiteSettings } from "@/lib/settings";
import { cn } from "@/lib/utils";
import { PublicShell } from "@/components/layout/public-shell";
import { ProtectedVideoPlayer } from "@/components/videos/protected-video-player";
import { MembershipPlanSelector } from "@/components/checkout/membership-plan-selector";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const video = await getVideoDetails(slug, null);
  if (!video) return { title: "Video Tidak Ditemukan" };
  return {
    title: video.title,
    description: video.description ?? `Materi video ${video.category.name} di CELC.`,
  };
}

export default async function VideoWatchPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const user = await getCurrentUser();
  const video = await getVideoDetails(
    slug,
    user ? { role: user.role, membershipExpiresAt: user.membershipExpiresAt } : null
  );

  if (!video) {
    notFound();
  }

  const [playlist, settings] = await Promise.all([
    getCategoryPlaylist(video.categoryId),
    getSiteSettings(),
  ]);

  const isPaidMember = canAccessPaidContent(user?.role, user?.membershipExpiresAt);
  const currentIndex = playlist.findIndex((item) => item.id === video.id);
  const prevVideo = currentIndex > 0 ? playlist[currentIndex - 1] : null;
  const nextVideo = currentIndex < playlist.length - 1 ? playlist[currentIndex + 1] : null;

  return (
    <PublicShell>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-6">
        {/* Back Breadcrumb */}
        <div className="mb-5 flex flex-wrap items-center gap-2 text-sm text-celc-muted">
          <Link
            href="/videos"
            className="inline-flex items-center gap-1.5 font-medium hover:text-celc-primary transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Katalog Video
          </Link>
          <span>/</span>
          <Link
            href={`/videos?category=${video.category.slug}`}
            className="font-medium hover:text-celc-primary transition-colors"
          >
            {video.category.name}
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Main Player / Paywall Area */}
          <div className="lg:col-span-2 space-y-6">
            {video.hasAccess && video.youtubeId ? (
              <ProtectedVideoPlayer
                youtubeId={video.youtubeId}
                title={video.title}
                isPaid={video.isPaid}
                viewerEmail={user?.email ?? null}
              />
            ) : (
              /* Server-Side Anti-Leak Paywall Banner: ZERO youtubeId or iframe sent to client */
              <div className="rounded-3xl border border-amber-300/60 bg-gradient-to-br from-celc-dark via-[#231414] to-celc-primary-dark p-6 sm:p-10 text-white shadow-lg space-y-6">
                <div className="text-center">
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-celc-accent/40 bg-celc-accent/15 text-celc-accent">
                    <Lock className="h-7 w-7" />
                  </div>
                  <Badge className="bg-celc-accent text-celc-dark border-0 mb-3">
                    <Crown className="h-3.5 w-3.5" />
                    Khusus Member Paid CELC
                  </Badge>
                  <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                    Materi Video Ini Terkunci
                  </h2>
                  <p className="mx-auto mt-2 max-w-lg text-sm text-zinc-300 leading-relaxed">
                    Pilih paket langganan <strong>Bulanan</strong> atau <strong>Per-Semester</strong>{" "}
                    untuk membuka seluruh video eksklusif dan fasilitas Diskusi Anytime bersama tutor.
                  </p>
                </div>

                <MembershipPlanSelector
                  monthlyPrice={settings.membershipMonthlyPrice}
                  semesterPrice={settings.membershipSemesterPrice}
                  isAuthenticated={Boolean(user)}
                  callbackUrl={`/videos/${video.slug}`}
                  dark
                />
              </div>
            )}

            {/* Member Paid WA Group Button below player */}
            {video.hasAccess && isPaidMember && settings.memberWaGroupLink && (
              <Card className="border-emerald-200 bg-emerald-50/70 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
                    <MessageCircle className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-emerald-950">
                      Diskusi Anytime · Grup WhatsApp Member Paid
                    </p>
                    <p className="text-xs text-emerald-800 flex items-center gap-1 mt-0.5">
                      <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                      Khusus diskusi konsep & materi (bukan joki tugas/ujian).
                    </p>
                  </div>
                </div>
                <Button
                  size="sm"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white shrink-0"
                  asChild
                >
                  <a
                    href={settings.memberWaGroupLink}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Gabung Grup WA
                  </a>
                </Button>
              </Card>
            )}

            {/* Video Metadata */}
            <Card className="p-6">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <Badge variant="offline">{video.category.name}</Badge>
                {video.isPaid ? (
                  <Badge variant="paid">
                    {video.hasAccess ? (
                      <>
                        <CheckCircle2 className="h-3 w-3" /> Paid · Terbuka
                      </>
                    ) : (
                      <>
                        <Lock className="h-3 w-3" /> Paid Member
                      </>
                    )}
                  </Badge>
                ) : (
                  <Badge variant="free">
                    <Play className="h-3 w-3 fill-emerald-700" /> Free Video
                  </Badge>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-celc-dark">
                {video.title}
              </h1>

              {video.description && (
                <p className="mt-4 text-sm sm:text-base text-zinc-600 leading-relaxed whitespace-pre-line">
                  {video.description}
                </p>
              )}

              {/* Prev / Next Navigation */}
              <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-celc-border pt-5">
                {prevVideo ? (
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/videos/${prevVideo.slug}`}>
                      <ArrowLeft className="h-4 w-4" />
                      Materi Sebelumnya
                    </Link>
                  </Button>
                ) : (
                  <span />
                )}
                {nextVideo && (
                  <Button size="sm" asChild>
                    <Link href={`/videos/${nextVideo.slug}`}>
                      Materi Berikutnya
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                )}
              </div>
            </Card>
          </div>

          {/* Playlist Sidebar */}
          <div className="lg:col-span-1">
            <Card className="sticky top-28 overflow-hidden">
              <div className="border-b border-celc-border bg-zinc-50/70 px-5 py-4">
                <div className="flex items-center gap-2 text-sm font-bold text-celc-dark">
                  <ListVideo className="h-4 w-4 text-celc-primary" />
                  Playlist {video.category.name}
                </div>
                <p className="mt-0.5 text-xs text-celc-muted">
                  {playlist.length} video berurutan
                </p>
              </div>
              <div className="divide-y divide-celc-border max-h-[60vh] overflow-y-auto">
                {playlist.map((item, idx) => {
                  const isActive = item.id === video.id;
                  return (
                    <Link
                      key={item.id}
                      href={`/videos/${item.slug}`}
                      className={cn(
                        "flex items-start gap-3 px-5 py-4 transition-colors",
                        isActive ? "bg-celc-primary-light" : "hover:bg-zinc-50"
                      )}
                    >
                      <span
                        className={cn(
                          "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                          isActive
                            ? "bg-celc-primary text-white"
                            : "bg-zinc-100 text-zinc-600"
                        )}
                      >
                        {idx + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p
                          className={cn(
                            "text-sm font-semibold leading-snug line-clamp-2",
                            isActive ? "text-celc-primary" : "text-celc-dark"
                          )}
                        >
                          {item.title}
                        </p>
                        <div className="mt-1.5">
                          {item.isPaid ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700">
                              <Lock className="h-3 w-3" /> Paid
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                              <Play className="h-3 w-3 fill-emerald-700" /> Free
                            </span>
                          )}
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </PublicShell>
  );
}
