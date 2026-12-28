import type { ImageLoaderProps } from "next/image";

const CLOUDINARY_HOST = "res.cloudinary.com";
const UPLOAD_MARKER = "/image/upload/";

function clampWidth(width: number): number {
  if (!Number.isFinite(width) || width <= 0) return 480;
  if (width > 1440) return 1440;
  return Math.round(width);
}

function clampQuality(quality?: number): string {
  if (!quality || !Number.isFinite(quality)) return "auto:good";
  if (quality >= 90) return "auto:best";
  if (quality <= 50) return "auto:low";
  return "auto:good";
}

export default function cloudinaryLoader({ src, width, quality }: ImageLoaderProps): string {
  if (!src || src.startsWith("blob:") || src.startsWith("data:")) {
    return src;
  }

  const safeWidth = clampWidth(width);

  if (!src.includes(CLOUDINARY_HOST) || !src.includes(UPLOAD_MARKER)) {
    const separator = src.includes("?") ? "&" : "?";
    return `${src}${separator}w=${safeWidth}${quality ? `&q=${quality}` : ""}`;
  }

  const [base, tail] = src.split(UPLOAD_MARKER, 2);
  if (!tail) return src;

  const segments = tail.split("/");
  const firstLooksLikeTransform =
    segments.length > 1 && /(^|,)(f_|q_|c_|w_|h_|dpr_|g_|ar_|e_|b_|r_|fl_)/.test(segments[0]);
  const rest = firstLooksLikeTransform ? segments.slice(1).join("/") : tail;

  // Explicit f_webp (instead of f_auto) and no dpr_auto:
  // - Next.js srcSet already accounts for devicePixelRatio via `width`
  // - Cloudinary serves `Cache-Control: public, immutable` without `Vary: Accept, User-Agent, DPR`
  //   so CDN edges cache a single shared WebP across all browsers (preserving PNG alpha).
  const transforms = [
    "f_webp",
    `q_${clampQuality(quality)}`,
    "c_limit",
    `w_${safeWidth}`,
  ].join(",");

  return `${base}${UPLOAD_MARKER}${transforms}/${rest}`;
}
