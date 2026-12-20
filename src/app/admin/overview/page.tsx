import type { Metadata } from "next";
import Link from "next/link";
import {
  Users,
  Crown,
  Video,
  ReceiptText,
  Clock,
  Wallet,
  CalendarDays,
  ArrowRight,
  FileText,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { formatDate, formatRupiah } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Dashboard Pengelola" };
export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const user = await requireAdmin();
  const isSuperadmin = user.role === "superadmin";

  const [
    totalUsers,
    paidUsers,
    totalVideos,
    totalPosts,
    pendingTrx,
    approvedTrxAgg,
    activeClasses,
    recentPending,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { role: "paid" } }),
    prisma.video.count(),
    prisma.post.count(),
    prisma.transaction.count({ where: { status: "pending" } }),
    prisma.transaction.aggregate({
      where: { status: "approved" },
      _sum: { amount: true },
      _count: { id: true },
    }),
    prisma.offlineClass.findMany({
      where: { isActive: true },
      orderBy: { scheduleDate: "asc" },
      include: { _count: { select: { registrations: true } } },
    }),
    isSuperadmin
      ? prisma.transaction.findMany({
          where: { status: "pending" },
          orderBy: { createdAt: "desc" },
          take: 5,
          include: { user: { select: { name: true, email: true } } },
        })
      : Promise.resolve([]),
  ]);

  const totalRevenue = approvedTrxAgg._sum.amount ?? 0;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-celc-primary">
            {isSuperadmin ? "Workspace Owner" : "Workspace Tutor"}
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-celc-dark">
            Halo, {user.name} 👋
          </h1>
          <p className="mt-1 text-sm text-celc-muted">
            Ringkasan aktivitas konten, kuota kelas offline, dan transaksi platform CELC.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href="/admin/videos">
              <Video className="h-4 w-4" /> Kelola Video
            </Link>
          </Button>
          <Button size="sm" asChild>
            <Link href="/admin/posts">
              <FileText className="h-4 w-4" /> Tulis Artikel
            </Link>
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-celc-muted">Pendapatan Approved</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <Wallet className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-extrabold text-celc-dark">
            {isSuperadmin ? formatRupiah(totalRevenue) : "Khusus Owner"}
          </p>
          <p className="mt-1 text-xs text-celc-muted">
            {approvedTrxAgg._count.id} transaksi selesai
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-celc-muted">Transaksi Pending</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <Clock className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-extrabold text-celc-dark">{pendingTrx}</p>
          <p className="mt-1 text-xs text-celc-muted">Menunggu verifikasi</p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-celc-muted">User Paid / Total</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-celc-primary-light text-celc-primary">
              <Crown className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-extrabold text-celc-dark">
            {paidUsers} <span className="text-base font-medium text-celc-muted">/ {totalUsers}</span>
          </p>
          <p className="mt-1 text-xs text-celc-muted flex items-center gap-1">
            <Users className="h-3 w-3" /> Akun terdaftar
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-celc-muted">Total Materi</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-100 text-celc-dark">
              <Video className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-extrabold text-celc-dark">
            {totalVideos} <span className="text-base font-medium text-celc-muted">video</span>
          </p>
          <p className="mt-1 text-xs text-celc-muted">{totalPosts} artikel blog</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Offline Class Quota Monitor */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <CardTitle className="flex items-center gap-2 text-base">
              <CalendarDays className="h-4 w-4 text-celc-primary" />
              Kuota Kelas Offline Aktif
            </CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/admin/classes">
                Kelola <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {activeClasses.length === 0 ? (
              <p className="text-sm text-celc-muted">Belum ada kelas aktif.</p>
            ) : (
              activeClasses.map((cls) => {
                const filled = cls._count.registrations;
                const pct = Math.min(100, Math.round((filled / Math.max(1, cls.quota)) * 100));
                return (
                  <div key={cls.id} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="font-semibold text-celc-dark truncate">{cls.title}</span>
                      <Badge variant={filled >= cls.quota ? "danger" : "neutral"}>
                        {filled}/{cls.quota}
                      </Badge>
                    </div>
                    <div className="h-2 w-full rounded-full bg-zinc-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-celc-primary"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <p className="text-xs text-celc-muted">{formatDate(cls.scheduleDate, true)}</p>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        {/* Recent Pending Transactions (Superadmin) */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <CardTitle className="flex items-center gap-2 text-base">
              <ReceiptText className="h-4 w-4 text-celc-primary" />
              Transaksi Pending Terbaru
            </CardTitle>
            {isSuperadmin && (
              <Button variant="ghost" size="sm" asChild>
                <Link href="/admin/transactions">
                  Verifikasi <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            )}
          </CardHeader>
          <CardContent>
            {!isSuperadmin ? (
              <div className="rounded-xl bg-zinc-50 border border-celc-border p-5 text-sm text-celc-muted">
                Verifikasi pembayaran dan manajemen akun user hanya dapat diakses oleh{" "}
                <strong className="text-celc-dark">Owner</strong>.
              </div>
            ) : recentPending.length === 0 ? (
              <p className="text-sm text-celc-muted">
                Semua transaksi sudah diverifikasi. Tidak ada antrian pending.
              </p>
            ) : (
              <div className="divide-y divide-celc-border">
                {recentPending.map((tx) => (
                  <div key={tx.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-celc-dark font-mono">
                        {tx.orderCode}
                      </p>
                      <p className="text-xs text-celc-muted truncate">
                        {tx.user.name} ·{" "}
                        {tx.itemType === "membership" ? "Membership Paid" : "Kelas Offline"}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-bold text-celc-dark">{formatRupiah(tx.amount)}</p>
                      <Badge variant="warning">Pending</Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
