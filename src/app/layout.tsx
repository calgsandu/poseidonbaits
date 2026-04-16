import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { getVisibleCategories } from "@/lib/db/queries";
import { NAV_CATEGORIES } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Poseidon Baits — Nadă profesională pentru pescuit",
  description:
    "SRL Poseidon Baits — magazin online de nadă profesională pentru carp fishing. Testate în regim de competiție. Cantemir, Moldova.",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  let navCategories = NAV_CATEGORIES;
  try {
    const dbCategories = await getVisibleCategories();
    if (dbCategories.length > 0) {
      navCategories = dbCategories.map((c) => ({ name: c.name, slug: c.slug }));
    }
  } catch {
    // DB unreachable — fall back to NAV_CATEGORIES so the site still renders.
  }

  return (
    <html lang="ro" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-[var(--color-primary)] text-white">
        <Navbar categories={navCategories} />
        <main className="flex-1">{children}</main>
        <Footer categories={navCategories} />
      </body>
    </html>
  );
}
