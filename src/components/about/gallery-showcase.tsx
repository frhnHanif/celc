"use client";

import { useState } from "react";
import { Monitor, Users } from "lucide-react";
import type { GalleryMode } from "@prisma/client";
import { cn, formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { SmartImage } from "@/components/ui/smart-image";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export interface PublicGalleryItem {
  id: string;
  title: string;
  caption: string | null;
  imageUrl: string;
  mode: GalleryMode;
  takenAt: string | null;
}

export function GalleryShowcase({ items }: { items: PublicGalleryItem[] }) {
  const [mode, setMode] = useState<"all" | GalleryMode>("all");
  const [preview, setPreview] = useState<PublicGalleryItem | null>(null);

  const filtered = mode === "all" ? items : items.filter((i) => i.mode === mode);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {(
          [
            { key: "all", label: `Semua Dokumentasi (${items.length})` },
            { key: "offline", label: "Kelas Offline" },
            { key: "online", label: "Sesi Online" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setMode(tab.key)}
            className={cn(
              "rounded-full border px-4 py-2 text-sm font-semibold transition-colors cursor-pointer",
              mode === tab.key
                ? "border-celc-primary bg-celc-primary text-white shadow-sm"
                : "border-celc-border bg-white text-zinc-700 hover:bg-zinc-50"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {filtered.map((item) => (
          <Card
            key={item.id}
            onClick={() => setPreview(item)}
            className="overflow-hidden cursor-pointer group hover:shadow-md transition-all"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-100">
              <SmartImage
                src={item.imageUrl}
                alt={item.title}
                fill
                sizes="(max-width: 640px) 100vw, 50vw"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute left-3 top-3">
                <Badge variant={item.mode === "offline" ? "offline" : "dark"}>
                  {item.mode === "offline" ? (
                    <>
                      <Users className="h-3 w-3" /> Offline
                    </>
                  ) : (
                    <>
                      <Monitor className="h-3 w-3" /> Online
                    </>
                  )}
                </Badge>
              </div>
            </div>
            <div className="p-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-bold text-celc-dark">{item.title}</h3>
                {item.takenAt && (
                  <span className="text-[11px] text-celc-muted shrink-0">
                    {formatDate(item.takenAt)}
                  </span>
                )}
              </div>
              {item.caption && (
                <p className="mt-1.5 text-sm text-celc-muted leading-relaxed">{item.caption}</p>
              )}
            </div>
          </Card>
        ))}
      </div>

      <Dialog open={Boolean(preview)} onOpenChange={(o) => !o && setPreview(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{preview?.title}</DialogTitle>
            <DialogDescription>{preview?.caption}</DialogDescription>
          </DialogHeader>
          {preview && (
            <div className="relative h-[60vh] w-full overflow-hidden rounded-xl border border-celc-border bg-zinc-50">
              <SmartImage
                src={preview.imageUrl}
                alt={preview.title}
                fill
                sizes="(max-width: 768px) 100vw, 672px"
                className="object-contain"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
