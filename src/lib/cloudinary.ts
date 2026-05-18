const CLOUDINARY_HOST = "res.cloudinary.com";
const UPLOAD_MARKER = "/image/upload/";

export type CloudinaryPreset =
  | "thumb"
  | "card"
  | "detail"
  | "gallery"
  | "hero"
  | "category"
  | "blog"
  | "avatar"
  | "og";

type Transforms = {
  width?: number;
  height?: number;
  crop?: "limit" | "fill" | "fit" | "thumb" | "scale";
  gravity?: "auto" | "face" | "center";
  aspectRatio?: string;
  quality?: "auto" | "auto:good" | "auto:best" | "auto:low" | "auto:eco";
  format?: "auto" | "webp" | "avif" | "jpg" | "png";
  dpr?: "auto" | number;
  blur?: number;
};

const PRESETS: Record<CloudinaryPreset, Transforms> = {
  thumb:    { width: 120,  height: 120,  crop: "fill",  gravity: "auto" },
  card:     { width: 480,  height: 480,  crop: "fill",  gravity: "auto" },
  detail:   { width: 1100,                crop: "limit" },
  gallery:  { width: 900,  height: 900,  crop: "fill",  gravity: "auto" },
  hero:     { width: 1600, height: 900,  crop: "fill",  gravity: "auto" },
  category: { width: 720,  height: 540,  crop: "fill",  gravity: "auto" },
  blog:     { width: 1200, height: 630,  crop: "fill",  gravity: "auto" },
  avatar:   { width: 96,   height: 96,   crop: "fill",  gravity: "face" },
  og:       { width: 1200, height: 630,  crop: "fill",  gravity: "auto" },
};

function isCloudinaryUrl(src: string): boolean {
  return src.includes(CLOUDINARY_HOST) && src.includes(UPLOAD_MARKER);
}

function buildTransforms(t: Transforms): string {
  const parts: string[] = [`f_${t.format ?? "auto"}`, `q_${t.quality ?? "auto"}`];
  if (t.crop) parts.push(`c_${t.crop}`);
  if (t.gravity) parts.push(`g_${t.gravity}`);
  if (t.aspectRatio) parts.push(`ar_${t.aspectRatio}`);
  if (t.width) parts.push(`w_${Math.round(t.width)}`);
  if (t.height) parts.push(`h_${Math.round(t.height)}`);
  parts.push(`dpr_${t.dpr ?? "auto"}`);
  if (t.blur) parts.push(`e_blur:${t.blur}`);
  return parts.join(",");
}

export function cldUrl(src: string, preset: CloudinaryPreset, overrides?: Transforms): string {
  if (!src || !isCloudinaryUrl(src)) return src;

  const [base, tail] = src.split(UPLOAD_MARKER, 2);
  if (!tail) return src;

  const segments = tail.split("/");
  const firstLooksLikeTransform =
    segments.length > 1 && /(^|,)(f_|q_|c_|w_|h_|dpr_|g_|ar_|e_|b_|r_|fl_)/.test(segments[0]);
  const rest = firstLooksLikeTransform ? segments.slice(1).join("/") : tail;

  const transforms = buildTransforms({ ...PRESETS[preset], ...overrides });
  return `${base}${UPLOAD_MARKER}${transforms}/${rest}`;
}

export function cldBlurDataUrl(src: string): string | undefined {
  if (!src || !isCloudinaryUrl(src)) return undefined;
  const [base, tail] = src.split(UPLOAD_MARKER, 2);
  if (!tail) return undefined;
  const segments = tail.split("/");
  const firstLooksLikeTransform =
    segments.length > 1 && /(^|,)(f_|q_|c_|w_|h_|dpr_|g_|ar_|e_|b_|r_|fl_)/.test(segments[0]);
  const rest = firstLooksLikeTransform ? segments.slice(1).join("/") : tail;
  return `${base}${UPLOAD_MARKER}f_auto,q_auto:low,w_24,e_blur:400/${rest}`;
}

export { isCloudinaryUrl };
