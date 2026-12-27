"use client";

import { usePathname } from "next/navigation";
import { Footer } from "@/components/layout/footer";
import { CartToast } from "@/components/layout/cart-toast";
import { Navbar } from "@/components/layout/navbar";
import { PageUpdatesPopup } from "@/components/layout/page-updates-popup";
import { CookieConsentBanner } from "@/components/legal/cookie-consent-banner";
import type { NavCategory } from "@/lib/constants";
import type { PageNotice } from "@/lib/site-pages";

export function SiteChrome({
  categories,
  isAdmin,
  pageNotices,
  children,
}: {
  categories: NavCategory[];
  isAdmin: boolean;
  pageNotices: PageNotice[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  if (pathname.startsWith("/admin")) {
    return <>{children}</>;
  }

  return (
    <>
      <Navbar categories={categories} isAdmin={isAdmin} />
      <CartToast />
      <main className="flex-1 bg-white text-[var(--color-primary)]">{children}</main>
      <Footer categories={categories} />
      <CookieConsentBanner />
      {/* Never cover the order button. */}
      {!pathname.startsWith("/checkout") && (
        <PageUpdatesPopup notices={pageNotices} />
      )}
    </>
  );
}
