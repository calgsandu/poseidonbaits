import type { Metadata } from "next";
import { SITE } from "@/lib/constants";
import { toPlainText } from "@/lib/rich-text";

export const DEFAULT_SEO_TITLE = "Poseidon Baits";
export const SEO_TITLE_TEMPLATE = "%s — Poseidon Baits";
export const DEFAULT_SEO_DESCRIPTION =
  "SRL Poseidon Baits — magazin online de nadă profesională pentru carp fishing. Testate în regim de competiție. Cantemir, Moldova.";
export const DEFAULT_OG_IMAGE = "/og/poseidon-og.png";
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
  "http://localhost:3000";

export function absoluteUrl(path = "/") {
  if (/^https?:\/\//i.test(path)) return path;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalizedPath}`;
}

export function canonical(path = "/"): NonNullable<Metadata["alternates"]> {
  return {
    canonical: absoluteUrl(path),
  };
}

export function openGraph(
  path: string,
  options: {
    title: string;
    description?: string | null;
    image?: string | null;
    type?: "website" | "article";
  },
): NonNullable<Metadata["openGraph"]> {
  return {
    title: options.title,
    description: options.description ?? DEFAULT_SEO_DESCRIPTION,
    url: absoluteUrl(path),
    siteName: SITE.name,
    locale: "ro_MD",
    type: options.type ?? "website",
    images: [
      {
        url: absoluteUrl(options.image ?? DEFAULT_OG_IMAGE),
        width: 1200,
        height: 630,
        alt: options.title,
      },
    ],
  };
}

export const twitter: NonNullable<Metadata["twitter"]> = {
  card: "summary_large_image",
  title: DEFAULT_SEO_TITLE,
  description: DEFAULT_SEO_DESCRIPTION,
  images: [absoluteUrl(DEFAULT_OG_IMAGE)],
};

export const noIndexMetadata: Pick<Metadata, "robots"> = {
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export function truncateDescription(value: string | null | undefined, fallback = DEFAULT_SEO_DESCRIPTION) {
  const text = toPlainText(value).replace(/\s+/g, " ").trim() || fallback;
  return text.length > 160 ? `${text.slice(0, 157).trim()}...` : text;
}
