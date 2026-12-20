"use client";

import { ShieldCheck } from "lucide-react";

export function ProtectedVideoPlayer({
  youtubeId,
  title,
  isPaid,
  viewerEmail,
}: {
  youtubeId: string;
  title: string;
  isPaid: boolean;
  viewerEmail?: string | null;
}) {
  return (
    <div
      onContextMenu={(e) => e.preventDefault()}
      className="relative overflow-hidden rounded-2xl border border-celc-border bg-black shadow-md aspect-video select-none"
    >
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0&modestbranding=1`}
        title={title}
        className="h-full w-full"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />

      {isPaid && viewerEmail && (
        <div className="pointer-events-none absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-black/45 px-2.5 py-1 text-[10px] font-mono text-white/75 backdrop-blur-[2px]">
          <ShieldCheck className="h-3 w-3 text-celc-accent" />
          <span>{viewerEmail} · CELC Protected</span>
        </div>
      )}
    </div>
  );
}
