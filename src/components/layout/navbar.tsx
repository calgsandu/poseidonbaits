"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, Menu, Phone, Search, ShoppingCart, User, X } from "lucide-react";
import { useState } from "react";
import { NAV_CATEGORIES, SITE } from "@/lib/constants";

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSearch, setMobileSearch] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-[#023757] text-white shadow-lg shadow-black/20">
      {/* Top bar */}
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:gap-6 lg:px-6">
        {/* Mobile: burger */}
        <button
          type="button"
          aria-label="Deschide meniul"
          onClick={() => setMobileOpen(true)}
          className="lg:hidden"
        >
          <Menu className="h-6 w-6" />
        </button>

        {/* Desktop: search */}
        <form
          action="/magazin"
          className="hidden flex-1 items-center gap-2 rounded-full bg-white/10 px-4 py-2 ring-1 ring-white/10 transition focus-within:bg-white/15 focus-within:ring-[var(--color-secondary)] lg:flex lg:max-w-xs"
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
          className="mx-auto flex items-center lg:mx-0 lg:flex-1 lg:justify-center"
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
        <div className="flex items-center gap-2 sm:gap-4 lg:flex-1 lg:justify-end">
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

          <Link href="/cont/favorite" aria-label="Favorite" className="hidden sm:block">
            <Heart className="h-5 w-5" />
          </Link>
          <Link href="/cos" aria-label="Coș" className="relative">
            <ShoppingCart className="h-5 w-5 sm:h-6 sm:w-6" />
            <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--color-neon)] px-1 text-[10px] font-bold text-[#023757]">
              0
            </span>
          </Link>
          <Link href="/autentificare" aria-label="Cont" className="hidden sm:block">
            <User className="h-5 w-5" />
          </Link>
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
      <nav className="hidden border-t border-white/10 lg:block">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-6 px-6 py-3 text-[13px] font-semibold uppercase tracking-wider xl:gap-10">
          {NAV_CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              href={`/categorie/${cat.slug}`}
              className="transition hover:text-[var(--color-secondary)]"
            >
              {cat.name}
            </Link>
          ))}
          <Link
            href="/magazin"
            className="transition hover:text-[var(--color-secondary)]"
          >
            Toate categoriile
          </Link>
        </div>
      </nav>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute left-0 top-0 flex h-full w-80 max-w-[85vw] flex-col bg-[#023757] text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
              <Image src="/logo.png" alt="Poseidon Baits" width={150} height={40} className="h-9 w-auto" />
              <button
                type="button"
                aria-label="Închide"
                onClick={() => setMobileOpen(false)}
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-6">
              <p className="mb-3 text-xs font-bold uppercase tracking-wider text-white/50">
                Categorii
              </p>
              <ul className="space-y-1">
                {NAV_CATEGORIES.map((cat) => (
                  <li key={cat.slug}>
                    <Link
                      href={`/categorie/${cat.slug}`}
                      onClick={() => setMobileOpen(false)}
                      className="block rounded-md px-3 py-2 text-sm font-medium uppercase tracking-wide hover:bg-white/10"
                    >
                      {cat.name}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    href="/magazin"
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-md px-3 py-2 text-sm font-medium uppercase tracking-wide hover:bg-white/10"
                  >
                    Toate produsele
                  </Link>
                </li>
              </ul>

              <p className="mb-3 mt-8 text-xs font-bold uppercase tracking-wider text-white/50">
                Cont
              </p>
              <ul className="space-y-1">
                <li>
                  <Link
                    href="/autentificare"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-white/10"
                  >
                    <User className="h-4 w-4" /> Autentificare
                  </Link>
                </li>
                <li>
                  <Link
                    href="/cont/favorite"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-white/10"
                  >
                    <Heart className="h-4 w-4" /> Favorite
                  </Link>
                </li>
                <li>
                  <Link
                    href="/contact"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-white/10"
                  >
                    <Phone className="h-4 w-4" /> Contact
                  </Link>
                </li>
              </ul>
            </div>

            <div className="border-t border-white/10 px-4 py-4">
              <a
                href={SITE.phoneHref}
                className="flex items-center gap-2 text-sm font-medium"
              >
                <Phone className="h-4 w-4 text-[var(--color-secondary)]" />
                {SITE.phone}
              </a>
              <p className="mt-1 text-xs text-white/60">{SITE.address}</p>
            </div>
          </aside>
        </div>
      )}
    </header>
  );
}
