"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ChevronDown,
  Heart,
  Menu,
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
import { useCartCount, useCartLastAddedAt } from "@/lib/stores/cart-store";
import { useCartFlash } from "@/lib/stores/use-cart-flash";
import { useWishlistCount } from "@/lib/stores/wishlist-store";
import { useHydrated } from "@/lib/stores/use-hydrated";

// The logo hangs between two halves of five; more would not fit on the row.
const MAX_CATEGORIES = 10;

const MENU_LINKS = [
  { href: "/capturi", label: "Capturi" },
  { href: "/blog", label: "Blog" },
  { href: "/despre-noi", label: "Despre noi" },
  { href: "/magazine-partenere", label: "Magazine partenere" },
  { href: "/livrare", label: "Livrare" },
  { href: "/contact", label: "Contact" },
];

function SearchForm({ className = "" }: { className?: string }) {
  return (
    <form
      action="/magazin"
      role="search"
      className={`flex h-11 items-center gap-2.5 rounded-xl bg-white/10 px-3.5 ring-1 ring-white/15 transition-[background-color,color,box-shadow] duration-[var(--duration-180)] focus-within:bg-white focus-within:text-[var(--color-primary)] focus-within:ring-2 focus-within:ring-[var(--color-secondary)] hover:bg-white/15 focus-within:hover:bg-white ${className}`}
    >
      <Search aria-hidden className="h-[18px] w-[18px] shrink-0 opacity-75" />
      <input
        name="q"
        type="search"
        aria-label="Caută un produs"
        placeholder="Caută un produs"
        className="h-full w-full min-w-0 bg-transparent text-[15px] outline-none placeholder:text-current placeholder:opacity-70"
      />
    </form>
  );
}

function DesktopCategory({
  cat,
  align,
}: {
  cat: NavCategory;
  align: "left" | "right";
}) {
  const [open, setOpen] = useState(false);
  const subs = cat.subcategories ?? [];
  const panel = useAnimatedDisclosure(open && subs.length > 0, 240);

  return (
    <li
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
      onClick={() => setOpen(false)}
    >
      <Link
        href={`/categorie/${cat.slug}`}
        className="font-display flex h-11 items-center gap-1 whitespace-nowrap text-[15px] uppercase tracking-[0.03em] transition-colors duration-[var(--duration-180)] hover:text-[var(--color-secondary)] xl:text-[17px]"
      >
        {cat.name}
        {subs.length > 0 && (
          <ChevronDown
            aria-hidden
            className={`hidden h-3.5 w-3.5 opacity-60 transition-transform duration-200 xl:block ${open ? "rotate-180" : ""}`}
          />
        )}
      </Link>

      {panel.shouldRender && (
        <div
          className={`absolute top-full z-50 pt-1.5 ${align === "left" ? "left-0" : "right-0"}`}
        >
          <div
            data-state={panel.state}
            className={`motion-popover flex w-[25rem] overflow-hidden rounded-2xl bg-white text-[var(--color-primary)] shadow-2xl shadow-black/35 ${
              align === "left" ? "origin-top-left" : "origin-top-right"
            }`}
          >
            {cat.imageUrl && (
              <div className="relative w-36 shrink-0 bg-[var(--water-sky)]">
                <Image
                  src={cat.imageUrl}
                  alt=""
                  fill
                  sizes="144px"
                  className="object-cover"
                />
              </div>
            )}
            <ul className="flex-1 p-2">
              {subs.map((sub) => (
                <li key={sub.slug}>
                  <Link
                    href={`/categorie/${sub.slug}`}
                    className="block rounded-lg px-3 py-2.5 text-[15px] font-semibold transition-colors hover:bg-[var(--water-sky)]"
                  >
                    {sub.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </li>
  );
}

function MobileCategory({ cat }: { cat: NavCategory }) {
  const [open, setOpen] = useState(false);
  const subs = cat.subcategories ?? [];
  const accordion = useAnimatedDisclosure(open && subs.length > 0, 250);

  return (
    <li className="border-b border-white/10">
      <div className="flex items-center">
        <Link
          href={`/categorie/${cat.slug}`}
          className="font-display flex-1 py-2.5 text-[1.7rem] uppercase leading-none"
        >
          {cat.name}
        </Link>
        {subs.length > 0 && (
          <button
            type="button"
            aria-expanded={open}
            aria-label={`Subcategorii ${cat.name}`}
            onClick={() => setOpen((v) => !v)}
            className="flex h-12 w-12 shrink-0 items-center justify-center"
          >
            <ChevronDown
              className={`h-5 w-5 text-[var(--color-secondary)] transition-transform duration-200 ${open ? "rotate-180" : ""}`}
            />
          </button>
        )}
      </div>
      {accordion.shouldRender && (
        <div data-state={accordion.state} className="motion-accordion">
          <ul>
            {subs.map((sub) => (
              <li key={sub.slug} className="last:pb-3">
                <Link
                  href={`/categorie/${sub.slug}`}
                  className="block py-2.5 pl-4 text-[17px] text-white/85"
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

function CountBadge({ count, label }: { count: number; label: string }) {
  if (count === 0) return null;
  return (
    <span className="absolute right-0 top-0 flex h-[19px] min-w-[19px] items-center justify-center rounded-full bg-[var(--color-neon)] px-1 text-[11px] font-bold leading-none text-[var(--color-primary-dark)]">
      {count}
      <span className="sr-only"> {label}</span>
    </span>
  );
}

const ICON_LINK =
  "motion-press relative flex h-11 w-11 items-center justify-center rounded-full hover:text-[var(--color-secondary)]";

export function Navbar({
  categories,
  isAdmin = false,
}: {
  categories: NavCategory[];
  isAdmin?: boolean;
}) {
  const menu = useRef<HTMLDialogElement>(null);
  const hydrated = useHydrated();
  const { data: session } = authClient.useSession();
  const cartCount = useCartCount();
  const wishlistCount = useWishlistCount();
  const lastAddedAt = useCartLastAddedAt();
  const justAdded = useCartFlash() && hydrated;
  const user = session?.user;

  const row = categories.slice(0, MAX_CATEGORIES);
  const half = Math.ceil(row.length / 2);

  return (
    <>
      <header className="sticky top-0 z-50 bg-[var(--color-primary)] text-white">
        <div className="mx-auto max-w-7xl px-2 sm:px-4 lg:px-6">
          <div className="grid h-[60px] grid-cols-[1fr_auto_1fr] items-center gap-3 lg:h-[68px]">
            <div className="flex items-center">
              <button
                type="button"
                aria-label="Deschide meniul"
                onClick={() => menu.current?.showModal()}
                className="motion-press flex h-11 w-11 items-center justify-center lg:hidden"
              >
                <Menu className="h-6 w-6" />
              </button>
              <SearchForm className="hidden w-full max-w-[21rem] lg:flex" />
            </div>

            {/* The crest hangs over the category row, like a pennant. */}
            <div className="w-12 lg:w-24">
              <Link
                href="/"
                className="mx-auto block w-fit lg:absolute lg:left-1/2 lg:top-2 lg:z-10 lg:-translate-x-1/2"
              >
                <Image
                  src="/logo.webp"
                  alt="Poseidon Baits, prima pagină"
                  width={240}
                  height={293}
                  priority
                  className="h-[52px] w-auto lg:h-[122px] lg:drop-shadow-[0_8px_14px_rgba(1,26,43,.45)]"
                />
              </Link>
            </div>

            <div className="flex items-center justify-end lg:gap-1">
              <div className="mr-3 hidden items-center gap-5 text-[15px] font-semibold lg:flex">
                <Link href="/capturi" className="hover:text-[var(--color-secondary)]">
                  Capturi
                </Link>
                <Link href="/blog" className="hover:text-[var(--color-secondary)]">
                  Blog
                </Link>
                <a
                  href={SITE.phoneHref}
                  className="flex items-center gap-1.5 whitespace-nowrap hover:text-[var(--color-secondary)]"
                >
                  <Phone aria-hidden className="h-4 w-4 text-[var(--color-secondary)]" />
                  {SITE.phone}
                </a>
              </div>
              <Link href="/favorite" aria-label="Favorite" className={ICON_LINK}>
                <Heart className="h-[22px] w-[22px]" />
                <CountBadge count={hydrated ? wishlistCount : 0} label="produse favorite" />
              </Link>
              <Link
                href="/cos"
                aria-label="Coș"
                className={`${ICON_LINK} ${
                  justAdded
                    ? "bg-[var(--color-neon)] text-[var(--color-primary-dark)] hover:text-[var(--color-primary-dark)]"
                    : ""
                }`}
              >
                {/* A new key replays the bite on every product added. */}
                <ShoppingCart
                  key={lastAddedAt}
                  className={`h-[22px] w-[22px] ${justAdded ? "bite" : ""}`}
                />
                <CountBadge count={hydrated ? cartCount : 0} label="produse în coș" />
              </Link>
              <UserMenu isAdmin={isAdmin} />
            </div>
          </div>

          {row.length > 0 && (
            <nav
              aria-label="Categorii"
              className="hidden grid-cols-[1fr_6rem_1fr] items-center gap-3 lg:grid"
            >
              <ul className="flex justify-between gap-3">
                {row.slice(0, half).map((cat) => (
                  <DesktopCategory key={cat.slug} cat={cat} align="left" />
                ))}
              </ul>
              <span aria-hidden />
              <ul className="flex justify-between gap-3">
                {row.slice(half).map((cat) => (
                  <DesktopCategory key={cat.slug} cat={cat} align="right" />
                ))}
              </ul>
            </nav>
          )}
        </div>
      </header>

      {/* Outside the sticky header, so on phones it scrolls away. */}
      <div className="bg-[var(--color-primary)] px-4 pb-3 text-white lg:hidden">
        <SearchForm />
      </div>

      <dialog
        ref={menu}
        aria-label="Meniu"
        className="sheet sheet-left on-water bg-gradient-to-b from-[var(--water-mid)] to-[var(--water-bed)] text-white"
        onClick={(e) => {
          const target = e.target as Element;
          if (target === e.currentTarget || target.closest("a")) menu.current?.close();
        }}
      >
        <div className="flex min-h-full flex-col px-5 pb-6 pt-3">
          <div className="flex items-center justify-between">
            <Link
              href="/magazin"
              className="text-[15px] font-semibold text-[var(--color-secondary)]"
            >
              Tot magazinul
            </Link>
            <button
              type="button"
              aria-label="Închide meniul"
              onClick={() => menu.current?.close()}
              className="-mr-2.5 flex h-11 w-11 items-center justify-center"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          <ul className="mt-1">
            {categories.map((cat) => (
              <MobileCategory key={cat.slug} cat={cat} />
            ))}
          </ul>

          <ul className="mt-5 grid grid-cols-2 gap-x-4">
            {MENU_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="block py-2.5 text-[16px] font-semibold">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-auto pt-6">
            {user ? (
              <div className="rounded-2xl bg-white/10 p-2">
                <Link href="/cont" className="flex items-center gap-3 rounded-xl p-2">
                  <span className="font-display flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--color-secondary)] text-xl text-[var(--color-primary-dark)]">
                    {getUserInitials(user.name, user.email)}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">
                      {getUserDisplayName(user.name)}
                    </span>
                    <span className="block truncate text-sm text-white/70">{user.email}</span>
                  </span>
                </Link>
                {isAdmin && (
                  <Link
                    href="/admin"
                    className="flex min-h-11 items-center gap-3 rounded-xl px-3 font-semibold"
                  >
                    <Shield aria-hidden className="h-[18px] w-[18px]" />
                    Admin
                  </Link>
                )}
                <Link
                  href="/cont/comenzi"
                  className="flex min-h-11 items-center gap-3 rounded-xl px-3 font-semibold"
                >
                  <Package aria-hidden className="h-[18px] w-[18px]" />
                  Comenzile mele
                </Link>
                <SignOutButton className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left font-semibold text-rose-200" />
              </div>
            ) : (
              <Link href="/autentificare" className="btn btn-neon w-full">
                <User aria-hidden className="h-[18px] w-[18px]" />
                Intră în cont
              </Link>
            )}
            <a
              href={SITE.phoneHref}
              className="font-display mt-5 flex items-center gap-2.5 text-3xl leading-none"
            >
              <Phone aria-hidden className="h-5 w-5 text-[var(--color-secondary)]" />
              {SITE.phone}
            </a>
            <p className="mt-1.5 text-sm text-white/70">{SITE.address}</p>
          </div>
        </div>
      </dialog>
    </>
  );
}
