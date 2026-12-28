"use client";

import { usePathname } from "next/navigation";
import { Footer } from "@/components/layout/footer";
import { CartToast } from "@/components/layout/cart-toast";
import { Navbar } from "@/components/layout/navbar";
import { PageUpdatesPopup } from "@/components/layout/page-updates-popup";
import { CookieConsentBanner } from "@/components/legal/cookie-consent-banner";
import type { NavCategory } from "@/lib/constants";
import type { PageNotice } from "@/lib/site-pages";
import type { SocialLinks } from "@/lib/social-links";

export function SiteChrome({
  categories,
  isAdmin,
  pageNotices,
  social,
  children,
}: {
  categories: NavCategory[];
  isAdmin: boolean;
  pageNotices: PageNotice[];
  social: SocialLinks;
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  if (pathname.startsWith("/admin")) {
    return (
      <div className="min-h-screen bg-white text-[var(--color-primary)]">
        {children}
      </div>
    );
  }

  return (
    <>
      <Navbar categories={categories} isAdmin={isAdmin} />
      <CartToast />
      <main className="flex-1 bg-white text-[var(--color-primary)]">{children}</main>
      <Footer categories={categories} social={social} />
      <CookieConsentBanner />
      {/* Never cover the order button. */}
      {!pathname.startsWith("/checkout") && (
        <PageUpdatesPopup notices={pageNotices} />
      )}
    </>
  );
}
