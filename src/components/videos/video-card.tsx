import Link from "next/link";
import { Lock, Play, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { SmartImage } from "@/components/ui/smart-image";

export interface VideoCardData {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  isPaid: boolean;
  order: number;
  category: {
    name: string;
    slug: string;
  };
  youtubeId: string | null;
  hasAccess: boolean;
}

export function VideoCard({ video }: { video: VideoCardData }) {
  const showThumbnail = video.hasAccess && Boolean(video.youtubeId);

  return (
    <Link href={`/videos/${video.slug}`} className="group block h-full">
      <Card className="flex h-full flex-col overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-zinc-300">
        {/* Thumbnail / Locked Cover */}
        <div className="relative aspect-video w-full overflow-hidden bg-zinc-900">
          {showThumbnail ? (
            <>
              <SmartImage
                src={`https://img.youtube.com/vi/${video.youtubeId}/hqdefault.jpg`}
                alt={video.title}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
              <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-celc-primary text-white shadow-lg">
                  <Play className="h-5 w-5 fill-white ml-0.5" />
                </span>
              </div>
            </>
          ) : (
            <div className="relative flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-celc-dark via-[#271717] to-celc-primary-dark px-6 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-celc-accent/30 bg-celc-accent/15 text-celc-accent mb-3">
                <Lock className="h-6 w-6" />
              </div>
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-200">
                Materi Eksklusif Member
              </p>
              <p className="mt-1 text-[11px] text-zinc-300">
                Upgrade ke Paid untuk membuka video
              </p>
            </div>
          )}

          {/* Top-left Access Badge */}
          <div className="absolute left-3 top-3">
            {!video.isPaid ? (
              <Badge variant="free" className="shadow-sm">
                <Play className="h-3 w-3 fill-emerald-700" />
                Free
              </Badge>
            ) : video.hasAccess ? (
              <Badge variant="paid" className="shadow-sm">
                <CheckCircle2 className="h-3 w-3" />
                Paid · Terbuka
              </Badge>
            ) : (
              <Badge variant="paid" className="shadow-sm">
                <Lock className="h-3 w-3" />
                Paid
              </Badge>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="flex flex-1 flex-col p-5">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-celc-primary">
              {video.category.name}
            </span>
            <span className="text-xs font-mono text-celc-muted">
              #{String(video.order).padStart(2, "0")}
            </span>
          </div>
          <h3 className="text-base font-bold leading-snug text-celc-dark group-hover:text-celc-primary transition-colors line-clamp-2">
            {video.title}
          </h3>
          {video.description && (
            <p className="mt-2 text-sm text-celc-muted leading-relaxed line-clamp-2">
              {video.description}
            </p>
          )}
        </div>
      </Card>
    </Link>
  );
}
