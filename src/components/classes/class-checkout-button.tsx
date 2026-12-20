"use client";

import { useState } from "react";
import { Loader2, AlertCircle, Ticket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createOfflineClassCheckoutAction } from "@/actions/checkout";

export function ClassCheckoutButton({
  offlineClassId,
  disabled = false,
  defaultPhone = "",
  label = "Daftar Kelas Sekarang",
}: {
  offlineClassId: string;
  disabled?: boolean;
  defaultPhone?: string;
  label?: string;
}) {
  const [phone, setPhone] = useState(defaultPhone);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCheckout() {
    setError(null);
    if (!disabled && phone.trim().length > 0 && phone.trim().replace(/\D/g, "").length < 9) {
      setError("Nomor WhatsApp tidak valid (minimal 9 digit).");
      return;
    }
    setLoading(true);
    try {
      const result = await createOfflineClassCheckoutAction(
        offlineClassId,
        phone.trim() || undefined
      );
      if (result?.error) {
        setError(result.error);
        setLoading(false);
      }
    } catch (err) {
      const digest =
        typeof err === "object" && err !== null && "digest" in err
          ? String((err as { digest?: unknown }).digest ?? "")
          : "";
      if (digest.startsWith("NEXT_REDIRECT")) {
        throw err;
      }
      setError("Terjadi kesalahan saat membuat invoice. Silakan coba lagi.");
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3">
      {!disabled && (
        <div className="space-y-1.5 text-left">
          <Label htmlFor="buyer-wa" className="text-xs font-semibold text-zinc-700">
            No. WhatsApp Aktif (untuk koordinasi peserta)
          </Label>
          <Input
            id="buyer-wa"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="0812xxxxxxxx"
          />
        </div>
      )}

      <Button
        onClick={handleCheckout}
        disabled={disabled || loading}
        size="lg"
        className="w-full"
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Ticket className="h-4 w-4" />
        )}
        {loading ? "Membuat Invoice..." : label}
      </Button>
      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-celc-primary-light px-3 py-2 text-xs text-celc-primary">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
