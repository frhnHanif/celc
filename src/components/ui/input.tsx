import * as React from "react";
import { cn } from "@/lib/utils";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-10 w-full rounded-xl border border-celc-border bg-white px-3.5 py-2 text-sm text-celc-dark placeholder:text-zinc-400 transition-colors focus-visible:outline-none focus-visible:border-celc-primary focus-visible:ring-2 focus-visible:ring-celc-primary/15 disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export { Input };
