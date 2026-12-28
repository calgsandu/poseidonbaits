import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AuthProvider } from "@/components/auth/auth-provider";
import { StoreSync } from "@/components/auth/store-sync";
import { SiteChrome } from "@/components/layout/site-chrome";
import { getCurrentUserWithProfile } from "@/lib/auth/helpers";
import { getSocialLinks, getVisibleCategories, type VisibleCategory } from "@/lib/db/queries";
import { getPageNotices } from "@/lib/db/site-pages";
import type { NavCategory } from "@/lib/constants";
import {
  absoluteUrl,
  canonical,
  DEFAULT_OG_IMAGE,
  DEFAULT_SEO_DESCRIPTION,
  DEFAULT_SEO_TITLE,
  openGraph,
  SEO_TITLE_TEMPLATE,
  SITE_URL,
  twitter,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${DEFAULT_SEO_TITLE} — Nadă profesională pentru pescuit`,
    template: SEO_TITLE_TEMPLATE,
  },
  description: DEFAULT_SEO_DESCRIPTION,
  alternates: canonical("/"),
  openGraph: openGraph("/", {
    title: `${DEFAULT_SEO_TITLE} — Nadă profesională pentru pescuit`,
    description: DEFAULT_SEO_DESCRIPTION,
    image: DEFAULT_OG_IMAGE,
  }),
  twitter,
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: "/apple-icon.png", type: "image/png", sizes: "180x180" }],
    shortcut: ["/favicon.ico"],
  },
  applicationName: DEFAULT_SEO_TITLE,
  appleWebApp: {
    capable: true,
    title: DEFAULT_SEO_TITLE,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  category: "ecommerce",
  other: {
    "theme-color": "#0B2545",
    "og:image:secure_url": absoluteUrl(DEFAULT_OG_IMAGE),
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

function buildNavTree(flat: VisibleCategory[]): NavCategory[] {
  const parents = flat.filter((c) => !c.parentId);
  return parents.map((p) => {
    const subcategories = flat
      .filter((c) => c.parentId === p.id)
      .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name))
      .map((c) => ({ name: c.name, slug: c.slug }));
    return {
      name: p.name,
      slug: p.slug,
      imageUrl: p.imageUrl,
      ...(subcategories.length > 0 ? { subcategories } : {}),
    };
  });
}

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // These round-trips block the whole shell, so never run them back to back.
  const [userResult, categoriesResult, noticesResult, socialResult] = await Promise.allSettled([
    getCurrentUserWithProfile(),
    getVisibleCategories(),
    getPageNotices(),
    getSocialLinks(),
  ]);

  // Session/DB hiccup (e.g. mid-logout re-render) — render as anonymous
  // instead of crashing the whole app shell into the global error page.
  const currentUser = userResult.status === "fulfilled" ? userResult.value : null;
  const isAdmin =
    currentUser?.profile?.role === "admin" ||
    currentUser?.profile?.role === "super_admin";

  // DB unreachable — render with empty nav rather than stale hardcoded data.
  const navCategories: NavCategory[] =
    categoriesResult.status === "fulfilled"
      ? buildNavTree(categoriesResult.value)
      : [];
  const pageNotices =
    noticesResult.status === "fulfilled" ? noticesResult.value : [];

  return (
    <html
      lang="ro"
      className="h-full antialiased"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col bg-[var(--color-primary)] text-white">
        <AuthProvider>
          <StoreSync />
          <SiteChrome
            categories={navCategories}
            isAdmin={isAdmin}
            pageNotices={pageNotices}
            social={socialResult.status === "fulfilled" ? socialResult.value : {}}
          >
            {children}
          </SiteChrome>
        </AuthProvider>
      </body>
    </html>
  );
}
