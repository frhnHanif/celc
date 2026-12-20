"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSanitize from "rehype-sanitize";
import { SmartImage } from "@/components/ui/smart-image";

export function MarkdownContent({ content }: { content: string }) {
  return (
    <div className="celc-prose">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSanitize]}
        components={{
          img: ({ src, alt, title }) => {
            if (typeof src !== "string" || !src.trim()) return null;
            const caption = (title || alt || "").trim();
            return (
              <span className="my-6 block overflow-hidden rounded-2xl border border-celc-border bg-white shadow-sm">
                <SmartImage
                  src={src}
                  alt={alt || "Gambar artikel"}
                  width={1200}
                  height={800}
                  sizes="(max-width: 1024px) 100vw, 800px"
                  className="mx-auto max-h-[540px] h-auto w-full object-contain bg-zinc-50"
                />
                {caption && (
                  <span className="block border-t border-celc-border bg-zinc-50/80 px-4 py-2 text-center text-xs italic text-celc-muted">
                    {caption}
                  </span>
                )}
              </span>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
