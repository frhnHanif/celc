"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Copy,
  Check,
  Upload,
  Loader2,
  CheckCircle2,
  AlertCircle,
  MessageCircle,
  ExternalLink,
} from "lucide-react";
import type { TrxStatus } from "@prisma/client";
import { submitPaymentProofAction } from "@/actions/checkout";
import { Button } from "@/components/ui/button";
import { SmartImage } from "@/components/ui/smart-image";
import {
  formatBytes,
  UPLOAD_HINT_TEXT,
  uploadImageFile,
} from "@/lib/image-optimize-client";
import { formatNumber } from "@/lib/utils";

export function CopyButton({ text, label = "Salin" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={handleCopy}
      className="h-8 gap-1.5 text-xs shrink-0"
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-emerald-600" />
          Disalin
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5" />
          {label}
        </>
      )}
    </Button>
  );
}

export function ExactAmountDisplay({ amount, uniqueCode }: { amount: number; uniqueCode: number }) {
  const formatted = formatNumber(amount);
  const head = formatted.slice(0, Math.max(0, formatted.length - 3));
  const tail = formatted.slice(-3);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-celc-accent-light/50 p-4">
      <div>
        <p className="text-xs font-semibold text-amber-900">
          Transfer Tepat Hingga 3 Digit Terakhir (Kode Unik: {uniqueCode})
        </p>
        <p className="mt-1 font-mono text-2xl sm:text-3xl font-extrabold text-celc-dark">
          Rp {head}
          <span className="rounded-md bg-celc-accent px-1.5 py-0.5 text-celc-dark">{tail}</span>
        </p>
      </div>
      <CopyButton text={String(amount)} label="Salin Nominal" />
    </div>
  );
}

export function ProofUploader({
  orderCode,
  initialProofUrl,
  status,
}: {
  orderCode: string;
  initialProofUrl: string | null;
  status: TrxStatus;
}) {
  const router = useRouter();
  const [proofUrl, setProofUrl] = useState<string | null>(initialProofUrl);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const inputEl = e.target;
    const file = inputEl.files?.[0];
    if (!file) return;

    setUploading(true);
    setMessage(null);

    try {
      const uploadData = await uploadImageFile(file, "proofs");
      const saveRes = await submitPaymentProofAction(orderCode, uploadData.url);
      if (saveRes.error) {
        setMessage({ type: "error", text: saveRes.error });
      } else {
        setProofUrl(uploadData.url);
        const sizeNote = uploadData.sizeBytes
          ? ` (${formatBytes(uploadData.sizeBytes)} WebP)`
          : "";
        setMessage({
          type: "success",
          text: `${saveRes.success ?? "Bukti transfer berhasil disimpan."}${sizeNote}`,
        });
        router.refresh();
      }
    } catch (error) {
      setMessage({
        type: "error",
        text:
          error instanceof Error
            ? error.message
            : "Terjadi kesalahan jaringan saat mengunggah bukti.",
      });
    } finally {
      setUploading(false);
      inputEl.value = "";
    }
  }

  return (
    <div className="space-y-4">
      {message && (
        <div
          className={`flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-sm ${
            message.type === "error"
              ? "border-red-200 bg-celc-primary-light text-celc-primary"
              : "border-emerald-200 bg-emerald-50 text-emerald-800"
          }`}
        >
          {message.type === "error" ? (
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {proofUrl && (
        <div className="rounded-xl border border-celc-border bg-zinc-50 p-3">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-semibold text-emerald-700 inline-flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Bukti Transfer Terunggah
            </span>
            <a
              href={proofUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-celc-primary hover:underline"
            >
              Lihat Ukuran Penuh <ExternalLink className="h-3 w-3" />
            </a>
          </div>
          <div className="relative h-60 w-full overflow-hidden rounded-lg border border-celc-border bg-white">
            <SmartImage
              src={proofUrl}
              alt="Bukti Transfer"
              fill
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-contain"
            />
          </div>
        </div>
      )}

      {status === "pending" && (
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-celc-border bg-zinc-50/70 px-6 py-6 text-center transition-colors hover:border-celc-primary/50 hover:bg-celc-primary-light/30">
          {uploading ? (
            <>
              <Loader2 className="h-7 w-7 animate-spin text-celc-primary mb-2" />
              <span className="text-sm font-semibold text-celc-dark">
                Mengunggah bukti transfer...
              </span>
            </>
          ) : (
            <>
              <Upload className="h-7 w-7 text-celc-primary mb-2" />
              <span className="text-sm font-semibold text-celc-dark">
                {proofUrl ? "Ganti Bukti Transfer" : "Upload Bukti Transfer (Opsional)"}
              </span>
              <span className="mt-1 text-xs text-celc-muted">
                {UPLOAD_HINT_TEXT}
              </span>
            </>
          )}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            disabled={uploading}
            className="hidden"
          />
        </label>
      )}
    </div>
  );
}

export function WhatsappConfirmButton({ url }: { url: string }) {
  return (
    <Button
      size="lg"
      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
      asChild
    >
      <a href={url} target="_blank" rel="noreferrer">
        <MessageCircle className="h-5 w-5" />
        Konfirmasi via WhatsApp
      </a>
    </Button>
  );
}
