import Link from "next/link";
import { Crown, CheckCircle2, MessageCircle, ArrowRight, ShieldAlert } from "lucide-react";
import { createMembershipCheckoutAction } from "@/actions/checkout";
import { formatRupiah } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface MembershipPlanSelectorProps {
  monthlyPrice: number;
  semesterPrice: number;
  isAuthenticated: boolean;
  callbackUrl?: string;
  dark?: boolean;
}

export function MembershipPlanSelector({
  monthlyPrice,
  semesterPrice,
  isAuthenticated,
  callbackUrl = "/dashboard",
  dark = false,
}: MembershipPlanSelectorProps) {
  const normalSemester = monthlyPrice * 6;
  const savings = Math.max(0, normalSemester - semesterPrice);

  const cardBase = dark
    ? "border-white/15 bg-white/5 text-white"
    : "border-celc-border bg-white text-celc-dark";

  const mutedText = dark ? "text-zinc-300" : "text-celc-muted";

  const benefits = [
    "Akses penuh seluruh video Paid (unlisted) semua mata kuliah",
    "Pembahasan soal UTS & UAS terstruktur",
    "Tombol Join Grup WA Member Paid — Diskusi Anytime bersama Tutor",
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Monthly Plan */}
        <div className={`flex flex-col justify-between rounded-2xl border p-6 ${cardBase}`}>
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-sm font-bold">Paket Bulanan</span>
              <Badge variant={dark ? "neutral" : "free"}>1 Bulan</Badge>
            </div>
            <p className="text-3xl font-extrabold tracking-tight">
              {formatRupiah(monthlyPrice)}
              <span className={`text-sm font-medium ${mutedText}`}> / bulan</span>
            </p>
            <p className={`mt-1.5 text-xs ${mutedText}`}>
              Ringan & fleksibel, diperpanjang rutin sesuai kebutuhan belajarmu.
            </p>

            <ul className={`mt-5 space-y-2.5 text-xs sm:text-sm ${mutedText}`}>
              {benefits.map((b) => (
                <li key={b} className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6">
            {isAuthenticated ? (
              <form action={createMembershipCheckoutAction}>
                <input type="hidden" name="plan" value="monthly" />
                <Button
                  type="submit"
                  variant={dark ? "outline" : "outline"}
                  size="lg"
                  className={
                    dark
                      ? "w-full border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                      : "w-full"
                  }
                >
                  Pilih Paket Bulanan
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </form>
            ) : (
              <Button
                variant="outline"
                size="lg"
                className={
                  dark
                    ? "w-full border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                    : "w-full"
                }
                asChild
              >
                <Link href={`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`}>
                  Masuk & Pilih Bulanan
                </Link>
              </Button>
            )}
          </div>
        </div>

        {/* Semester Plan (6 Months) */}
        <div
          className={`relative flex flex-col justify-between rounded-2xl border-2 p-6 ${
            dark
              ? "border-celc-accent bg-celc-accent/10 text-white"
              : "border-celc-primary bg-celc-primary-light/30 text-celc-dark"
          }`}
        >
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold">
                <Crown className="h-4 w-4 text-celc-accent" />
                Paket Per-Semester
              </span>
              <Badge className="bg-celc-accent text-celc-dark border-0">
                6 Bulan{savings > 0 ? ` · Hemat ${formatRupiah(savings)}` : ""}
              </Badge>
            </div>
            <p className="text-3xl font-extrabold tracking-tight">
              {formatRupiah(semesterPrice)}
              <span className={`text-sm font-medium ${mutedText}`}> / semester</span>
            </p>
            <p className={`mt-1.5 text-xs ${mutedText}`}>
              Setara {formatRupiah(Math.round(semesterPrice / 6))} / bulan — lebih tenang untuk 1 semester penuh.
            </p>

            <ul className={`mt-5 space-y-2.5 text-xs sm:text-sm ${mutedText}`}>
              {benefits.map((b) => (
                <li key={b} className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-celc-accent shrink-0 mt-0.5" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6">
            {isAuthenticated ? (
              <form action={createMembershipCheckoutAction}>
                <input type="hidden" name="plan" value="semester" />
                <Button
                  type="submit"
                  variant={dark ? "accent" : "default"}
                  size="lg"
                  className="w-full"
                >
                  <Crown className="h-4 w-4" />
                  Pilih Paket Semester
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </form>
            ) : (
              <Button variant={dark ? "accent" : "default"} size="lg" className="w-full" asChild>
                <Link href={`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`}>
                  <Crown className="h-4 w-4" />
                  Masuk & Pilih Semester
                </Link>
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Explicit Non-Joki Note */}
      <div
        className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-xs ${
          dark
            ? "border-amber-300/30 bg-amber-500/10 text-amber-100"
            : "border-amber-200 bg-amber-50 text-amber-900"
        }`}
      >
        <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
        <span>
          <strong className="inline-flex items-center gap-1">
            <MessageCircle className="h-3.5 w-3.5" /> Fasilitas Diskusi Anytime:
          </strong>{" "}
          Tautan grup WhatsApp khusus Member Paid terbuka langsung di Dashboard setelah verifikasi.{" "}
          <strong>Catatan penting:</strong> Khusus diskusi konsep & materi (bukan layanan joki tugas/ujian).
        </span>
      </div>
    </div>
  );
}
