"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Loader2, AlertCircle } from "lucide-react";
import { loginAction, registerAction, type ActionResult } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function LoginForm({ callbackUrl }: { callbackUrl?: string }) {
  const [state, action, isPending] = useActionState<ActionResult | undefined, FormData>(
    loginAction,
    undefined
  );

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="callbackUrl" value={callbackUrl ?? "/dashboard"} />

      {state?.error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-celc-primary-light px-3.5 py-3 text-sm text-celc-primary">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{state.error}</span>
        </div>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          placeholder="mahasiswa@kampus.ac.id"
          required
          autoComplete="email"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          placeholder="••••••••"
          required
          autoComplete="current-password"
        />
      </div>

      <Button type="submit" className="w-full" size="lg" disabled={isPending}>
        {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
        {isPending ? "Memproses..." : "Masuk ke Akun"}
      </Button>

      <p className="text-center text-sm text-celc-muted pt-1">
        Belum punya akun?{" "}
        <Link href="/register" className="font-semibold text-celc-primary hover:underline">
          Daftar gratis
        </Link>
      </p>
    </form>
  );
}

export function RegisterForm() {
  const [state, action, isPending] = useActionState<ActionResult | undefined, FormData>(
    registerAction,
    undefined
  );

  return (
    <form action={action} className="space-y-4">
      {state?.error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-celc-primary-light px-3.5 py-3 text-sm text-celc-primary">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{state.error}</span>
        </div>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="name">Nama Lengkap</Label>
        <Input
          id="name"
          name="name"
          type="text"
          placeholder="Alya Putri Pratama"
          required
          minLength={2}
          autoComplete="name"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          placeholder="mahasiswa@kampus.ac.id"
          required
          autoComplete="email"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          placeholder="Minimal 6 karakter"
          required
          minLength={6}
          autoComplete="new-password"
        />
      </div>

      <Button type="submit" className="w-full" size="lg" disabled={isPending}>
        {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
        {isPending ? "Mendaftarkan..." : "Buat Akun Free"}
      </Button>

      <p className="text-center text-sm text-celc-muted pt-1">
        Sudah punya akun?{" "}
        <Link href="/login" className="font-semibold text-celc-primary hover:underline">
          Masuk di sini
        </Link>
      </p>
    </form>
  );
}
