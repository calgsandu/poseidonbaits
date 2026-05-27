import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AuthProvider } from "@/components/auth/auth-provider";
import { StoreSync } from "@/components/auth/store-sync";
import { SiteChrome } from "@/components/layout/site-chrome";
import { getCurrentUserWithProfile } from "@/lib/auth/helpers";
import { getVisibleCategories, type VisibleCategory } from "@/lib/db/queries";
import type { NavCategory } from "@/lib/constants";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Poseidon Baits — Nadă profesională pentru pescuit",
  description:
    "SRL Poseidon Baits — magazin online de nadă profesională pentru carp fishing. Testate în regim de competiție. Cantemir, Moldova.",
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
      ...(subcategories.length > 0 ? { subcategories } : {}),
    };
  });
}

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  let navCategories: NavCategory[] = [];
  const currentUser = await getCurrentUserWithProfile();
  const isAdmin =
    currentUser?.profile?.role === "admin" ||
    currentUser?.profile?.role === "super_admin";

  try {
    const dbCategories = await getVisibleCategories();
    navCategories = buildNavTree(dbCategories);
  } catch {
    // DB unreachable — render with empty nav rather than stale hardcoded data.
  }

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
          <SiteChrome categories={navCategories} isAdmin={isAdmin}>
            {children}
          </SiteChrome>
        </AuthProvider>
      </body>
    </html>
  );
}
