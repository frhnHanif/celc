import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors",
  {
    variants: {
      variant: {
        default: "border-transparent bg-celc-primary text-white",
        free: "border-emerald-200 bg-emerald-50 text-emerald-700",
        paid: "border-amber-300 bg-amber-50 text-amber-800",
        offline: "border-red-200 bg-red-50 text-celc-primary",
        neutral: "border-celc-border bg-zinc-100 text-zinc-700",
        success: "border-emerald-200 bg-emerald-50 text-emerald-700",
        warning: "border-amber-300 bg-amber-50 text-amber-800",
        danger: "border-red-200 bg-red-50 text-red-700",
        dark: "border-zinc-800 bg-celc-dark text-white",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
