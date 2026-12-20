"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { PrivateClassFaq } from "@/lib/settings";
import { cn } from "@/lib/utils";

export function FaqAccordion({ faqs }: { faqs: PrivateClassFaq[] }) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="divide-y divide-celc-border rounded-2xl border border-celc-border bg-white overflow-hidden">
      {faqs.map((faq, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div key={faq.q}>
            <button
              type="button"
              onClick={() => setOpenIdx(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left font-bold text-sm sm:text-base text-celc-dark hover:bg-zinc-50 transition-colors cursor-pointer"
            >
              <span>{faq.q}</span>
              <ChevronDown
                className={cn(
                  "h-4 w-4 shrink-0 text-celc-primary transition-transform duration-150",
                  isOpen && "rotate-180"
                )}
              />
            </button>
            {isOpen && (
              <div className="px-6 pb-5 text-sm text-celc-muted leading-relaxed">
                {faq.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
