"use client";

import Image from "next/image";
import Link from "next/link";
import {
  Check,
  ChevronDown,
  ChevronRight,
  Heart,
  Menu,
  Newspaper,
  Package,
  Phone,
  Search,
  Shield,
  ShoppingCart,
  User,
  X,
} from "lucide-react";
import { useRef, useState } from "react";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { UserMenu } from "@/components/auth/user-menu";
import { useAnimatedDisclosure } from "@/hooks/use-animated-disclosure";
import { authClient } from "@/lib/auth/client";
import { getUserDisplayName, getUserInitials } from "@/lib/auth/user-display";
import { SITE, type NavCategory } from "@/lib/constants";
import { useCartCount } from "@/lib/stores/cart-store";
import { useCartFlash } from "@/lib/stores/use-cart-flash";
import { useWishlistCount } from "@/lib/stores/wishlist-store";
import { useHydrated } from "@/lib/stores/use-hydrated";

// ─── Desktop category item with optional dropdown ────────────────────────────

function DesktopCatItem({ cat }: { cat: NavCategory }) {
  const [open, setOpen] = useState(false);
  const hasChildren = (cat.subcategories?.length ?? 0) > 0;
  const dropdown = useAnimatedDisclosure(open && hasChildren, 240);

  return (
    <div
      className="relative"
      onMouseEnter={() => hasChildren && setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <Link
        href={`/categorie/${cat.slug}`}
        className="motion-press flex items-center gap-1 whitespace-nowrap py-1 leading-none hover:text-[var(--color-secondary)]"
      >
        {cat.name}
        {hasChildren && (
          <ChevronDown
            className={`h-3 w-3 shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          />
        )}
      </Link>

      {hasChildren && dropdown.shouldRender && (
        <div className="absolute left-0 top-full z-50 pt-1">
          <div
            data-state={dropdown.state}
            className="motion-popover min-w-[200px] origin-top-left overflow-hidden rounded-xl border border-white/10 bg-[var(--color-primary-dark,#0B2545)] shadow-2xl shadow-black/40"
          >
            {cat.subcategories!.map((sub) => (
              <Link
                key={sub.slug}
                href={`/categorie/${sub.slug}`}
                className="motion-press flex items-center justify-between px-4 py-2.5 text-[13px] font-medium text-white/80 hover:bg-white/10 hover:text-white"
              >
                {sub.name}
                <ChevronRight className="h-3.5 w-3.5 opacity-40" />
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Mobile category item with optional accordion ────────────────────────────

function MobileCatItem({
  cat,
  onClose,
}: {
  cat: NavCategory;
  onClose: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const hasChildren = (cat.subcategories?.length ?? 0) > 0;
  const accordion = useAnimatedDisclosure(expanded && hasChildren, 250);

  if (!hasChildren) {
    return (
      <li>
        <Link
          href={`/categorie/${cat.slug}`}
          onClick={onClose}
          className="motion-press block rounded-md px-2 py-2.5 text-[1.05rem] font-medium tracking-wide hover:bg-[var(--color-surface)]"
        >
          {cat.name}
        </Link>
      </li>
    );
  }

  return (
    <li>
      <div className="flex items-center">
        <Link
          href={`/categorie/${cat.slug}`}
          onClick={onClose}
          className="motion-press flex-1 rounded-l-md px-2 py-2.5 text-[1.05rem] font-medium tracking-wide hover:bg-[var(--color-surface)]"
        >
          {cat.name}
        </Link>
        <button
          type="button"
          aria-label={expanded ? "Restrânge" : "Extinde"}
          onClick={() => setExpanded((v) => !v)}
          className="motion-press flex h-10 w-10 shrink-0 items-center justify-center rounded-r-md hover:bg-[var(--color-surface)]"
        >
          <ChevronDown
            className={`h-4 w-4 text-[var(--color-primary-light)] transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
          />
        </button>
      </div>

      {accordion.shouldRender && (
        <div data-state={accordion.state} className="motion-accordion">
          <ul className="ml-4 mt-1 space-y-0.5 border-l-2 border-[var(--color-primary-light)]/20 pl-3">
            {cat.subcategories!.map((sub) => (
              <li key={sub.slug}>
                <Link
                  href={`/categorie/${sub.slug}`}
                  onClick={onClose}
                  className="motion-press block rounded-md px-2 py-2 text-[0.95rem] font-medium text-[var(--color-primary-light)] hover:bg-[var(--color-surface)] hover:text-[var(--color-primary)]"
                >
                  {sub.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </li>
  );
}

// ─── Navbar ──────────────────────────────────────────────────────────────────

export function Navbar({
  categories,
  isAdmin = false,
}: {
  categories: NavCategory[];
  isAdmin?: boolean;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const mobileDrawer = useAnimatedDisclosure(mobileOpen, 280);
  const searchOverlay = useAnimatedDisclosure(searchFocused, 220);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const hydrated = useHydrated();
  const { data: session } = authClient.useSession();
  const cartCount = useCartCount();
  const wishlistCount = useWishlistCount();
  const cartFlash = useCartFlash();
  const cartBadge = hydrated ? cartCount : 0;
  const wishlistBadge = hydrated ? wishlistCount : 0;
  const initials = getUserInitials(session?.user?.name, session?.user?.email);
  const showCartFlash = hydrated && cartFlash;

  const cartButtonClasses = `relative flex items-center justify-center rounded-full transition ${
    showCartFlash
      ? "motion-press h-9 w-9 bg-[var(--color-neon)] text-[var(--color-primary)]"
      : "motion-press h-9 w-9 text-white hover:text-[var(--color-neon)]"
  }`;

  const closeMobile = () => setMobileOpen(false);

  return (
    <header className="sticky top-0 z-50 bg-[var(--color-primary)] text-white shadow-lg shadow-black/20">
      {/* Top bar */}
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:gap-4 lg:gap-5 lg:px-6 lg:py-4">
        {/* Logo */}
        <Link href="/" className="flex shrink-0 items-center">
          <Image
            src="/logo.png"
            alt="Poseidon Baits"
            width={220}
            height={60}
            priority
            className="h-10 w-auto sm:h-12 lg:h-14"
          />
        </Link>

        {/* Search */}
        <form
          action="/magazin"
          onSubmit={() => setSearchFocused(false)}
          className={`relative flex min-w-0 flex-1 items-center gap-2 rounded-full px-3 py-2 transition-[background-color,box-shadow,color] duration-[var(--duration-180)] ease-[var(--ease-out)] sm:px-4 ${
            searchFocused
              ? "z-50 bg-white text-[var(--color-primary)] ring-2 ring-[var(--color-secondary)] shadow-lg"
              : "bg-white/10 ring-1 ring-white/10 hover:bg-white/15"
          }`}
        >
          <Search
            className={`h-4 w-4 shrink-0 transition ${
              searchFocused ? "text-[var(--color-primary)]" : "text-white/70"
            }`}
          />
          <input
            ref={searchInputRef}
            name="q"
            type="search"
            placeholder="Caută un produs..."
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            className={`w-full min-w-0 bg-transparent text-sm focus:outline-none ${
              searchFocused
                ? "placeholder:text-[var(--color-text-muted)]"
                : "placeholder:text-white/60"
            }`}
          />
        </form>

        {/* Right cluster */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3 lg:gap-4">
          {/* Desktop: Blog */}
          <Link
            href="/blog"
            className="motion-press hidden items-center gap-1.5 rounded-full bg-[var(--color-secondary)] px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[var(--color-primary)] hover:bg-white lg:flex"
          >
            <Newspaper className="h-4 w-4" />
            <span>Blog</span>
          </Link>

          {/* Desktop: Phone */}
          <a
            href={SITE.phoneHref}
            className="hidden items-center gap-2 text-sm font-medium lg:flex"
          >
            <Phone className="h-4 w-4 text-[var(--color-secondary)]" />
            <span>{SITE.phone}</span>
          </a>

          {/* Cart */}
          <Link href="/cos" aria-label="Coș" className={cartButtonClasses}>
            {showCartFlash ? (
              <Check className="h-5 w-5" />
            ) : (
              <ShoppingCart className="h-5 w-5" />
            )}
            <span
              className={`absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold ${
                showCartFlash
                  ? "bg-[var(--color-primary)] text-[var(--color-neon)]"
                  : "bg-[var(--color-neon)] text-[var(--color-primary)]"
              }`}
            >
              {cartBadge}
            </span>
          </Link>

          {/* Wishlist */}
          <Link
            href="/favorite"
            aria-label="Favorite"
            className="motion-press relative flex h-9 w-9 items-center justify-center"
          >
            <Heart className="h-5 w-5" />
            <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--color-neon)] px-1 text-[10px] font-bold text-[var(--color-primary)]">
              {wishlistBadge}
            </span>
          </Link>

          {/* Desktop: Account */}
          <UserMenu isAdmin={isAdmin} />

          {/* Mobile: Hamburger */}
          <button
            type="button"
            aria-label="Deschide meniul"
            onClick={() => setMobileOpen(true)}
            className="motion-press flex h-9 w-9 items-center justify-center lg:hidden"
          >
            <Menu className="h-6 w-6" />
          </button>
        </div>
      </div>

      {/* Search focus overlay */}
      {searchOverlay.shouldRender && (
        <div
          aria-hidden
          data-state={searchOverlay.state}
          onMouseDown={(e) => {
            e.preventDefault();
            searchInputRef.current?.blur();
          }}
          className="motion-overlay fixed inset-0 z-40 bg-black/55 backdrop-blur-[2px]"
        />
      )}

      {/* Desktop category nav */}
      {categories.length > 0 && (
        <nav className="hidden border-t border-white/10 lg:block">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-6 py-2.5 text-[10px] font-semibold uppercase tracking-[0.06em] xl:text-[11px]">
            {categories.map((cat) => (
              <DesktopCatItem key={cat.slug} cat={cat} />
            ))}
          </div>
        </nav>
      )}

      {/* Mobile drawer */}
      {mobileDrawer.shouldRender && (
        <div className="pointer-events-none fixed inset-0 z-50 lg:hidden">
          <div
            data-state={mobileDrawer.state}
            className="motion-overlay absolute inset-0 bg-black/60 backdrop-blur-[2px]"
            onClick={closeMobile}
          />
          <aside
            data-state={mobileDrawer.state}
            className="motion-drawer-right pointer-events-auto absolute right-0 top-0 flex h-full w-80 max-w-[85vw] flex-col bg-white text-[var(--color-primary)] shadow-2xl"
          >
            {/* Drawer header */}
            <div className="flex items-center justify-between px-5 pb-4 pt-6">
              <Link
                href="/blog"
                onClick={closeMobile}
                className="motion-press flex items-center gap-2 rounded-full bg-[var(--color-secondary)] px-4 py-2 text-sm font-bold uppercase tracking-wider text-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-white"
              >
                <Newspaper className="h-4 w-4" />
                Blog
              </Link>

              <button
                type="button"
                aria-label="Închide"
                onClick={closeMobile}
                className="motion-press rounded-full hover:text-[var(--color-primary-hover)]"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Categories list */}
            <div className="flex-1 overflow-y-auto px-5 py-2">
              <ul className="space-y-0.5">
                {categories.map((cat) => (
                  <MobileCatItem key={cat.slug} cat={cat} onClose={closeMobile} />
                ))}
              </ul>
            </div>

            {/* Footer: account + phone */}
            <div className="border-t border-black/8 px-5 py-4">
              {session?.user ? (
                <div className="mb-3 rounded-[1.5rem] border border-black/6 bg-white p-3">
                  <Link
                    href="/cont"
                    onClick={closeMobile}
                    className="motion-press block rounded-[1.1rem] px-3 py-3 hover:bg-[var(--color-surface)]"
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--color-primary-light)]">
                      Cont activ
                    </p>
                    <div className="mt-2.5 flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-primary)] text-sm font-bold text-white">
                        {initials}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">
                          {getUserDisplayName(session.user.name)}
                        </p>
                        <p className="truncate text-xs text-[var(--color-text-muted)]">
                          {session.user.email}
                        </p>
                      </div>
                    </div>
                  </Link>

                  <div className="mt-2 grid gap-1">
                    {isAdmin ? (
                      <Link
                        href="/admin"
                        onClick={closeMobile}
                        className="motion-press flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-[var(--color-surface)]"
                      >
                        <Shield className="h-4 w-4" />
                        Admin
                      </Link>
                    ) : null}
                    <Link
                      href="/cont/comenzi"
                      onClick={closeMobile}
                      className="motion-press flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-[var(--color-surface)]"
                    >
                      <Package className="h-4 w-4" />
                      Comenzile mele
                    </Link>
                    <SignOutButton className="motion-press flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-rose-600 hover:bg-white" />
                  </div>
                </div>
              ) : (
                <Link
                  href="/autentificare"
                  onClick={closeMobile}
                  className="motion-press mb-3 flex items-center justify-center gap-2 rounded-full bg-[var(--color-primary)] px-5 py-2.5 text-sm font-bold uppercase tracking-wider text-white! hover:bg-[var(--color-primary-hover)]"
                >
                  <User className="h-4 w-4" />
                  Intră în cont
                </Link>
              )}

              <a
                href={SITE.phoneHref}
                className="flex items-center gap-2 text-sm font-medium text-[var(--color-primary)]"
              >
                <Phone className="h-4 w-4 text-[var(--color-primary-light)]" />
                {SITE.phone}
              </a>
              <p className="mt-1 text-xs text-[color:color-mix(in_srgb,var(--color-primary)_60%,transparent)]">
                {SITE.address}
              </p>
            </div>
          </aside>
        </div>
      )}
    </header>
  );
}
