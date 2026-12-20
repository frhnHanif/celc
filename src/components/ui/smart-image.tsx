import Image, { type ImageProps } from "next/image";

function shouldBypassOptimization(src: string, forceUnoptimized?: boolean): boolean {
  if (forceUnoptimized) return true;
  const trimmed = src.trim();
  if (!trimmed) return true;

  if (
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:") ||
    trimmed.startsWith("/api/media/") ||
    trimmed.startsWith("/api/uploads/")
  ) {
    return true;
  }

  const cleanPath = trimmed.split("?")[0]?.split("#")[0]?.toLowerCase() ?? "";
  if (cleanPath.endsWith(".svg")) {
    return true;
  }

  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    try {
      const { protocol, hostname } = new URL(trimmed);
      if (protocol !== "https:") return true;
      if (
        hostname === "img.youtube.com" ||
        hostname.endsWith(".public.blob.vercel-storage.com")
      ) {
        return false;
      }
      return true;
    } catch {
      return true;
    }
  }

  return false;
}

export interface SmartImageProps extends Omit<ImageProps, "unoptimized" | "priority"> {
  forceUnoptimized?: boolean;
}

export function SmartImage({
  src,
  alt,
  forceUnoptimized,
  ...props
}: SmartImageProps) {
  const unoptimized =
    typeof src === "string" ? shouldBypassOptimization(src, forceUnoptimized) : Boolean(forceUnoptimized);

  return <Image src={src} alt={alt} unoptimized={unoptimized} {...props} />;
}
