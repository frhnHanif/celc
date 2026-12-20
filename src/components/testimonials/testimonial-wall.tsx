"use client";

import { useState } from "react";
import { Star, Quote, Image as ImageIcon } from "lucide-react";
import { cn, getInitials } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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

export interface PublicTestimonial {
  id: string;
  studentName: string;
  university: string;
  programType: string;
  highlightResult: string | null;
  quote: string;
  rating: number;
  avatarUrl: string | null;
  screenshotUrl: string | null;
}

export function TestimonialWall({ items }: { items: PublicTestimonial[] }) {
  const [filter, setFilter] = useState("all");
  const [lightbox, setLightbox] = useState<PublicTestimonial | null>(null);

  const programs = Array.from(new Set(items.map((t) => t.programType)));
  const filtered = filter === "all" ? items : items.filter((t) => t.programType === filter);

  return (
    <div className="space-y-8">
      {/* Program Filter */}
      <div className="flex flex-wrap justify-center gap-2">
        <button
          type="button"
          onClick={() => setFilter("all")}
          className={cn(
            "rounded-full border px-4 py-2 text-sm font-semibold transition-colors cursor-pointer",
            filter === "all"
              ? "border-celc-primary bg-celc-primary text-white shadow-sm"
              : "border-celc-border bg-white text-zinc-700 hover:bg-zinc-50"
          )}
        >
          Semua Cerita ({items.length})
        </button>
        {programs.map((prog) => {
          const active = filter === prog;
          return (
            <button
              key={prog}
              type="button"
              onClick={() => setFilter(prog)}
              className={cn(
                "rounded-full border px-4 py-2 text-sm font-semibold transition-colors cursor-pointer",
                active
                  ? "border-celc-primary bg-celc-primary text-white shadow-sm"
                  : "border-celc-border bg-white text-zinc-700 hover:bg-zinc-50"
              )}
            >
              {prog}
            </button>
          );
        })}
      </div>

      {/* Editorial Masonry Wall of Love */}
      <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
        {filtered.map((item) => (
          <Card
            key={item.id}
            className="break-inside-avoid p-6 space-y-4 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-0.5 text-celc-accent">
                {Array.from({ length: Math.min(5, Math.max(1, item.rating)) }).map((_, idx) => (
                  <Star key={idx} className="h-4 w-4 fill-celc-accent" />
                ))}
              </div>
              <Badge variant="offline" className="text-[10px]">
                {item.programType}
              </Badge>
            </div>

            {item.highlightResult && (
              <div>
                <Badge variant="free" className="text-xs px-3 py-1">
                  ✦ {item.highlightResult}
                </Badge>
              </div>
            )}

            <blockquote className="relative text-sm text-zinc-700 leading-relaxed">
              <Quote className="h-4 w-4 text-celc-primary/30 mb-1" />
              {item.quote}
            </blockquote>

            {item.screenshotUrl && (
              <button
                type="button"
                onClick={() => setLightbox(item)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-celc-primary hover:underline cursor-pointer"
              >
                <ImageIcon className="h-3.5 w-3.5" />
                Lihat Bukti Testimoni
              </button>
            )}

            <div className="flex items-center gap-3 border-t border-celc-border pt-4">
              <Avatar className="h-9 w-9">
                {item.avatarUrl && <AvatarImage src={item.avatarUrl} alt={item.studentName} />}
                <AvatarFallback>{getInitials(item.studentName)}</AvatarFallback>
              </Avatar>
              <div>
                <p className="text-sm font-bold text-celc-dark">{item.studentName}</p>
                <p className="text-xs text-celc-muted">{item.university}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Screenshot Lightbox */}
      <Dialog open={Boolean(lightbox)} onOpenChange={(o) => !o && setLightbox(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Bukti Testimoni · {lightbox?.studentName}</DialogTitle>
            <DialogDescription>{lightbox?.programType}</DialogDescription>
          </DialogHeader>
          {lightbox?.screenshotUrl && (
            <div className="relative h-[60vh] w-full overflow-hidden rounded-xl border border-celc-border bg-zinc-50">
              <SmartImage
                src={lightbox.screenshotUrl}
                alt={`Bukti testimoni ${lightbox.studentName}`}
                fill
                sizes="(max-width: 640px) 100vw, 512px"
                className="object-contain"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
