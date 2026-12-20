import Link from "next/link";
import { FlaskConical } from "lucide-react";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  href?: string;
  compact?: boolean;
  className?: string;
}

export function BrandLogo({ href = "/", compact = false, className }: BrandLogoProps) {
  const content = (
    <span className={cn("inline-flex items-center gap-2.5 group", className)}>
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-celc-primary text-white shadow-sm transition-transform group-hover:scale-105">
        <FlaskConical className="h-5 w-5" />
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-base font-extrabold tracking-tight text-celc-dark">
          CELC
        </span>
        {!compact && (
          <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-celc-muted">
            Chemical Engineering Learning Center
          </span>
        )}
      </span>
    </span>
  );

  if (!href) return content;
  return (
    <Link href={href} className="focus:outline-none">
      {content}
    </Link>
  );
}
