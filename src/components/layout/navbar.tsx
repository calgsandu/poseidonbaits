"use client";

import Image from "next/image";
import Link from "next/link";
import {
  Heart,
  Menu,
  Newspaper,
  Package,
  Phone,
  Search,
  ShoppingCart,
  User,
  X,
} from "lucide-react";
import { useState } from "react";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { UserMenu } from "@/components/auth/user-menu";
import { authClient } from "@/lib/auth/client";
import { getUserDisplayName, getUserInitials } from "@/lib/auth/user-display";
import { SITE, type NavCategory } from "@/lib/constants";
import { useCartCount } from "@/lib/stores/cart-store";
import { useWishlistCount } from "@/lib/stores/wishlist-store";
import { useHydrated } from "@/lib/stores/use-hydrated";

export function Navbar({ categories }: { categories: NavCategory[] }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSearch, setMobileSearch] = useState(false);
  const hydrated = useHydrated();
  const { data: session } = authClient.useSession();
  const cartCount = useCartCount();
  const wishlistCount = useWishlistCount();
  const cartBadge = hydrated ? cartCount : 0;
  const wishlistBadge = hydrated ? wishlistCount : 0;
  const initials = getUserInitials(session?.user?.name, session?.user?.email);

  return (
    <header className="sticky top-0 z-50 bg-[var(--color-primary)] text-white shadow-lg shadow-black/20">
      {/* Top bar */}
      <div className="relative mx-auto flex max-w-7xl items-center gap-3 px-4 py-4 sm:gap-6 lg:px-6 lg:py-5">
        {/* Mobile: burger */}
        <button
          type="button"
          aria-label="Deschide meniul"
          onClick={() => setMobileOpen(true)}
          className="justify-self-start lg:hidden"
        >
          <Menu className="h-6 w-6" />
        </button>

        {/* Desktop: search */}
        <form
          action="/magazin"
          className="hidden items-center gap-2 rounded-full bg-white/10 px-4 py-2 ring-1 ring-white/10 transition focus-within:bg-white/15 focus-within:ring-[var(--color-secondary)] lg:flex lg:w-full lg:max-w-xs"
        >
          <Search className="h-4 w-4 text-white/70" />
          <input
            name="q"
            type="search"
            placeholder="Caută un produs..."
            className="w-full bg-transparent text-sm placeholder:text-white/60 focus:outline-none"
          />
        </form>

        {/* Logo */}
        <Link
          href="/"
          className="pointer-events-auto absolute left-1/2 top-1/2 z-10 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center"
        >
          <Image
            src="/logo.png"
            alt="Poseidon Baits"
            width={220}
            height={60}
            priority
            className="h-10 w-auto sm:h-12 lg:h-14"
          />
        </Link>

        {/* Right side */}
        <div className="ml-auto flex items-center gap-2 sm:gap-4">
          <Link
            href="/blog"
            className="hidden items-center gap-1.5 rounded-full bg-[var(--color-secondary)] px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-[var(--color-primary)] transition hover:bg-white lg:flex"
          >
            <Newspaper className="h-4 w-4" />
            <span>Blog</span>
          </Link>

          <a
            href={SITE.phoneHref}
            className="hidden items-center gap-2 text-sm font-medium lg:flex"
          >
            <Phone className="h-4 w-4 text-[var(--color-secondary)]" />
            <span>{SITE.phone}</span>
          </a>

          <button
            type="button"
            aria-label="Caută"
            onClick={() => setMobileSearch((v) => !v)}
            className="lg:hidden"
          >
            <Search className="h-5 w-5" />
          </button>

          <Link href="/cont/favorite" aria-label="Favorite" className="relative hidden sm:block">
            <Heart className="h-5 w-5" />
            <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--color-neon)] px-1 text-[10px] font-bold text-[var(--color-primary)]">
              {wishlistBadge}
            </span>
          </Link>
          <Link href="/cos" aria-label="Coș" className="relative">
            <ShoppingCart className="h-5 w-5 sm:h-6 sm:w-6" />
            <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--color-neon)] px-1 text-[10px] font-bold text-[var(--color-primary)]">
              {cartBadge}
            </span>
          </Link>
          <UserMenu />
        </div>
      </div>

      {/* Mobile search dropdown */}
      {mobileSearch && (
        <div className="border-t border-white/10 px-4 py-3 lg:hidden">
          <form
            action="/magazin"
            className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 ring-1 ring-white/10"
          >
            <Search className="h-4 w-4 text-white/70" />
            <input
              name="q"
              autoFocus
              type="search"
              placeholder="Caută un produs..."
              className="w-full bg-transparent text-sm placeholder:text-white/60 focus:outline-none"
            />
          </form>
        </div>
      )}

      {/* Desktop category nav */}
      {categories.length > 0 && (
        <nav className="hidden border-t border-white/10 lg:block">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-5 gap-y-2 px-6 py-3 text-[13px] font-semibold uppercase tracking-wider xl:gap-x-8">
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/categorie/${cat.slug}`}
                className="whitespace-nowrap transition hover:text-[var(--color-secondary)]"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </nav>
      )}

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute left-0 top-0 flex h-full w-80 max-w-[85vw] flex-col bg-white text-[var(--color-primary)] shadow-2xl">
            <div className="flex items-center justify-between px-5 pb-4 pt-6">
              <div className="flex items-center gap-3">
                <Link
                  href="/cont/favorite"
                  aria-label="Favorite"
                  onClick={() => setMobileOpen(false)}
                  className="relative transition hover:text-[var(--color-primary-hover)]"
                >
                  <Heart className="h-6 w-6" />
                  <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--color-neon)] px-1 text-[10px] font-bold text-[var(--color-primary)]">
                    {wishlistBadge}
                  </span>
                </Link>
                <Link
                  href="/blog"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded-full bg-[var(--color-secondary)] px-3 py-2 text-xs font-bold uppercase tracking-wider text-[var(--color-primary)] transition hover:bg-[var(--color-primary)] hover:text-white"
                >
                  <Newspaper className="h-4 w-4" />
                  Blog
                </Link>
              </div>

              <button
                type="button"
                aria-label="Închide"
                onClick={() => setMobileOpen(false)}
                className="transition hover:text-[var(--color-primary-hover)]"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {session?.user ? (
                <div className="mb-5 rounded-[1.75rem] border border-black/6 bg-[var(--color-surface)] p-3">
                  <Link
                    href="/cont"
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-[1.3rem] bg-white px-4 py-4 shadow-sm transition hover:bg-sky-50"
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--color-primary-light)]">
                      Cont activ
                    </p>
                    <div className="mt-3 flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--color-primary)] text-sm font-bold text-white">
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
                    <Link
                      href="/cont/comenzi"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-medium transition hover:bg-white"
                    >
                      <Package className="h-4 w-4" />
                      Comenzile mele
                    </Link>
                    <SignOutButton
                      className="flex items-center gap-3 rounded-2xl px-3 py-3 text-left text-sm font-medium text-rose-600 transition hover:bg-white"
                    />
                  </div>
                </div>
              ) : (
                <Link
                  href="/autentificare"
                  onClick={() => setMobileOpen(false)}
                  className="mb-5 flex items-center justify-center gap-2 rounded-full bg-[var(--color-primary)] px-5 py-3 text-sm font-bold uppercase tracking-wider text-white transition hover:bg-[var(--color-primary-hover)]"
                >
                  <User className="h-4 w-4" />
                  Intră în cont
                </Link>
              )}

              <ul className="space-y-1.5">
                {categories.map((cat) => (
                  <li key={cat.slug}>
                    <Link
                      href={`/categorie/${cat.slug}`}
                      onClick={() => setMobileOpen(false)}
                      className="block rounded-md px-2 py-2.5 text-[1.05rem] font-medium tracking-wide transition hover:bg-[var(--color-surface)]"
                    >
                      {cat.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-black/8 px-5 py-4">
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
