import type { Metadata } from "next";
import Link from "next/link";
import {
  Crown,
  GraduationCap,
  Receipt,
  Clock,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  MessageCircle,
  Package,
  ShieldAlert,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import {
  requireAuth,
  canAccessPaidContent,
  isAdminRole,
  isMembershipExpired,
} from "@/lib/auth-helpers";
import { getSiteSettings } from "@/lib/settings";
import { formatDate, formatRupiah, getInitials } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MembershipPlanSelector } from "@/components/checkout/membership-plan-selector";

export const metadata: Metadata = { title: "Dashboard Akun" };
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await requireAuth();
  const isPaid = canAccessPaidContent(user.role, user.membershipExpiresAt);
  const expired = isMembershipExpired(user);
  const isAdmin = isAdminRole(user.role);

  const [settings, classCount, orderCount, pendingCount, recentTx] = await Promise.all([
    getSiteSettings(),
    prisma.classRegistration.count({ where: { userId: user.id } }),
    prisma.productOrder.count({ where: { userId: user.id } }),
    prisma.transaction.count({ where: { userId: user.id, status: "pending" } }),
    prisma.transaction.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 4,
    }),
  ]);

  return (
    <div className="space-y-8">
      {/* Profile & Membership Banner */}
      <Card className="p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <Avatar className="h-16 w-16 border-2 border-celc-primary/15">
            {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt={user.name} />}
            <AvatarFallback className="text-lg">{getInitials(user.name)}</AvatarFallback>
          </Avatar>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-extrabold text-celc-dark">{user.name}</h1>
              <Badge
                variant={
                  user.role === "superadmin"
                    ? "dark"
                    : user.role === "admin"
                      ? "offline"
                      : user.role === "paid"
                        ? expired
                          ? "danger"
                          : "paid"
                        : "free"
                }
              >
                {user.role === "paid"
                  ? expired
                    ? "Paid (Kedaluwarsa)"
                    : "Paid Member"
                  : user.role === "admin"
                    ? "Tutor"
                    : user.role === "superadmin"
                      ? "Owner"
                      : "Free Member"}
              </Badge>
            </div>
            <p className="text-sm text-celc-muted">{user.email}</p>
            {user.role === "paid" && user.membershipExpiresAt && (
              <p
                className={`mt-1 text-xs font-medium ${
                  expired ? "text-red-700" : "text-amber-800"
                }`}
              >
                {expired
                  ? `Membership berakhir pada ${formatDate(user.membershipExpiresAt)}`
                  : `Membership aktif hingga ${formatDate(user.membershipExpiresAt)}`}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {isPaid && settings.memberWaGroupLink && (
            <Button
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
              asChild
            >
              <a
                href={settings.memberWaGroupLink}
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle className="h-4 w-4" />
                Gabung Grup WA Member Paid
              </a>
            </Button>
          )}
          {isAdmin && (
            <Button variant="outline" asChild>
              <Link href="/admin/overview">
                <ShieldCheck className="h-4 w-4 text-celc-primary" />
                {user.role === "superadmin" ? "Buka Panel Owner" : "Buka Panel Tutor"}
              </Link>
            </Button>
          )}
        </div>
      </Card>

      {/* Member Paid WA Group Note */}
      {isPaid && settings.memberWaGroupLink && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-5 py-3.5 text-xs sm:text-sm text-emerald-900">
          <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-emerald-700" />
          <span>
            <strong>Fasilitas Diskusi Anytime aktif!</strong> Gunakan tombol{" "}
            <strong>Gabung Grup WA Member Paid</strong> di atas untuk berdiskusi konsep & materi
            bersama tutor. <em>(Khusus diskusi akademik — bukan layanan joki tugas/ujian.)</em>
          </span>
        </div>
      )}

      {/* Upgrade / Renew Plan Selector for Free or Expired users */}
      {!isPaid && (
        <Card className="p-6 sm:p-8 space-y-5">
          <div>
            <Badge variant="paid" className="mb-2">
              <Crown className="h-3.5 w-3.5" />
              {expired ? "Perpanjang Langganan" : "Upgrade ke Member Paid"}
            </Badge>
            <h2 className="text-xl font-extrabold text-celc-dark">
              {expired
                ? "Masa Aktif Membership Kamu Telah Berakhir"
                : "Pilih Paket Membership CELC"}
            </h2>
            <p className="mt-1 text-sm text-celc-muted">
              Pilih langganan per bulan yang ringan atau per semester yang lebih hemat untuk membuka
              semua video Paid dan tombol Gabung Grup WA Diskusi.
            </p>
          </div>
          <MembershipPlanSelector
            monthlyPrice={settings.membershipMonthlyPrice}
            semesterPrice={settings.membershipSemesterPrice}
            isAuthenticated
          />
        </Card>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-celc-muted">Akses Video</span>
            <Crown className={`h-5 w-5 ${isPaid ? "text-celc-accent" : "text-zinc-400"}`} />
          </div>
          <p className="mt-3 text-lg font-extrabold text-celc-dark">
            {isPaid ? "Full Access (Paid)" : "Gratis (Free)"}
          </p>
          <p className="mt-1 text-xs text-celc-muted">
            {isPaid ? "Semua video unlisted terbuka." : "Upgrade untuk membuka video Paid."}
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-celc-muted">Kelas Offline Diikuti</span>
            <GraduationCap className="h-5 w-5 text-celc-primary" />
          </div>
          <p className="mt-3 text-2xl font-extrabold text-celc-dark">{classCount}</p>
          <Link
            href="/dashboard/classes"
            className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-celc-primary hover:underline"
          >
            Lihat tiket & grup WA <ArrowRight className="h-3 w-3" />
          </Link>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-celc-muted">Pesanan Produk</span>
            <Package className="h-5 w-5 text-celc-primary" />
          </div>
          <p className="mt-3 text-2xl font-extrabold text-celc-dark">{orderCount}</p>
          <Link
            href="/dashboard/orders"
            className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-celc-primary hover:underline"
          >
            Pantau status pesanan <ArrowRight className="h-3 w-3" />
          </Link>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-celc-muted">Transaksi Pending</span>
            <Clock className="h-5 w-5 text-amber-600" />
          </div>
          <p className="mt-3 text-2xl font-extrabold text-celc-dark">{pendingCount}</p>
          <Link
            href="/dashboard/transactions"
            className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-celc-primary hover:underline"
          >
            Cek riwayat transaksi <ArrowRight className="h-3 w-3" />
          </Link>
        </Card>
      </div>

      {/* Recent Transactions */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-4">
          <CardTitle className="flex items-center gap-2 text-base">
            <Receipt className="h-4 w-4 text-celc-primary" />
            Aktivitas Transaksi Terakhir
          </CardTitle>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/dashboard/transactions">Lihat Semua</Link>
          </Button>
        </CardHeader>
        <CardContent>
          {recentTx.length === 0 ? (
            <div className="rounded-xl border border-dashed border-celc-border p-8 text-center text-sm text-celc-muted">
              Belum ada riwayat transaksi. Mulai belajar dari katalog video, daftar kelas intensif,
              atau pesan merchandise CELC.
            </div>
          ) : (
            <div className="divide-y divide-celc-border">
              {recentTx.map((tx) => (
                <Link
                  key={tx.id}
                  href={`/checkout/${tx.orderCode}`}
                  className="flex flex-wrap items-center justify-between gap-3 py-3.5 hover:bg-zinc-50 -mx-2 px-2 rounded-xl transition-colors"
                >
                  <div>
                    <p className="font-mono text-sm font-bold text-celc-dark">{tx.orderCode}</p>
                    <p className="text-xs text-celc-muted">
                      {tx.itemType === "membership"
                        ? tx.membershipPlan === "semester"
                          ? "Membership Semester (6 Bln)"
                          : "Membership Bulanan (1 Bln)"
                        : tx.itemType === "product"
                          ? "Pesanan Produk CELC"
                          : "Kelas Offline UTS/UAS"}{" "}
                      · {formatDate(tx.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-bold text-celc-dark">
                      {formatRupiah(tx.amount)}
                    </span>
                    {tx.status === "approved" && (
                      <Badge variant="success">
                        <CheckCircle2 className="h-3 w-3" /> Approved
                      </Badge>
                    )}
                    {tx.status === "pending" && <Badge variant="warning">Pending</Badge>}
                    {tx.status === "rejected" && <Badge variant="danger">Rejected</Badge>}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
