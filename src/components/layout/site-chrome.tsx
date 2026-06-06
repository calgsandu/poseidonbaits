"use client";

import { usePathname } from "next/navigation";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { CookieConsentBanner } from "@/components/legal/cookie-consent-banner";
import type { NavCategory } from "@/lib/constants";

export function SiteChrome({
  categories,
  isAdmin,
  children,
}: {
  categories: NavCategory[];
  isAdmin: boolean;
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  if (pathname.startsWith("/admin")) {
    return <>{children}</>;
  }

  return (
    <>
      <Navbar categories={categories} isAdmin={isAdmin} />
      <main className="flex-1">{children}</main>
      <Footer categories={categories} />
      <CookieConsentBanner />
    </>
  );
}
