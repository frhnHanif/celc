import * as React from "react";
import { cn } from "@/lib/utils";

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.ComponentProps<"textarea">
>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        "flex min-h-[100px] w-full rounded-xl border border-celc-border bg-white px-3.5 py-2.5 text-sm text-celc-dark placeholder:text-zinc-400 transition-colors focus-visible:outline-none focus-visible:border-celc-primary focus-visible:ring-2 focus-visible:ring-celc-primary/15 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      ref={ref}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";

export { Textarea };
