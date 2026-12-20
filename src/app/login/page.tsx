import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth-helpers";
import { BrandLogo } from "@/components/layout/brand-logo";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LoginForm } from "@/components/auth/auth-forms";

export const metadata: Metadata = {
  title: "Masuk",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const user = await getCurrentUser();
  if (user) {
    redirect("/dashboard");
  }

  const { callbackUrl } = await searchParams;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-celc-background px-4 py-12">
      <div className="mb-8">
        <BrandLogo href="/" />
      </div>

      <Card className="w-full max-w-md shadow-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Selamat Datang Kembali</CardTitle>
          <CardDescription>
            Masuk untuk mengakses materi video, kelas offline, dan riwayat belajarmu.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <LoginForm callbackUrl={callbackUrl} />

          {/* <div className="mt-6 rounded-xl border border-celc-border bg-zinc-50 p-3.5 text-xs text-celc-muted">
            <p className="font-semibold text-celc-dark mb-1.5">Akun Demo Lokal (Seed):</p>
            <ul className="space-y-1 font-mono text-[11px]">
              <li>Owner: superadmin@celc.id / Admin123!</li>
              <li>Tutor: tutor1@celc.id / Tutor123!</li>
              <li>Paid: paid@celc.id / Student123!</li>
              <li>Free: free@celc.id / Student123!</li>
            </ul>
          </div> */}
        </CardContent>
      </Card>
    </div>
  );
}
