"use client";

import { ExternalLink, Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { ADMIN_SECTIONS, isActiveSection } from "@/components/admin/sections";
import { Wave } from "@/components/ui/wave";

type Props = { userName: string; waiting: number };

function WaitingCount({ count, className = "" }: { count: number; className?: string }) {
  if (count === 0) return null;
  return (
    <span
      className={`flex h-6 min-w-6 items-center justify-center rounded-full bg-[var(--color-neon)] px-1.5 text-[13px] font-bold text-[var(--color-primary-dark)] ${className}`}
    >
      {count}
      <span className="sr-only"> de confirmat</span>
    </span>
  );
}

function MenuContent({ userName, waiting, onNavigate }: Props & { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <>
      <nav aria-label="Administrare" className="flex-1 overflow-y-auto px-3 py-2">
        <ul>
          {ADMIN_SECTIONS.map(({ href, label, icon: Icon, group }) => {
            const active = isActiveSection(href, pathname);
            return (
              <li key={href} className={group ? "mt-5" : ""}>
                <Link
                  href={href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-12 items-center gap-3 rounded-[10px] px-3 text-[16px] ${
                    active
                      ? "bg-white font-bold text-[var(--color-primary)]"
                      : "text-white hover:bg-white/10"
                  }`}
                >
                  <Icon aria-hidden className="h-5 w-5" />
                  {label}
                  {href === "/admin/comenzi" && (
                    <WaitingCount count={waiting} className="ml-auto" />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="px-6 pb-6 pt-3 text-[15px]">
        <p className="truncate text-white/75">{userName}</p>
        <Link
          href="/"
          className="mt-1 inline-flex min-h-11 items-center gap-2 font-semibold hover:underline"
        >
          Vezi site-ul
          <ExternalLink aria-hidden className="h-4 w-4" />
        </Link>
      </div>
    </>
  );
}

const Logo = () => (
  <Image
    src="/logosecundar.webp"
    alt="Poseidon Baits"
    width={400}
    height={152}
    priority
    className="h-auto w-32"
  />
);

const WATER = "on-water bg-gradient-to-b from-[var(--water-mid)] to-[var(--water-bed)] text-white";

/** Wide screens: the menu down the side. */
export function AdminSidebar(props: Props) {
  return (
    <aside className={`${WATER} sticky top-0 hidden h-screen w-60 shrink-0 flex-col lg:flex`}>
      <div className="px-6 pb-4 pt-7">
        <Logo />
      </div>
      <MenuContent {...props} />
    </aside>
  );
}

/** Phones: what is used most within thumb reach, the rest behind Meniu. */
export function AdminBottomBar(props: Props) {
  const pathname = usePathname();
  const sheet = useRef<HTMLDialogElement>(null);
  const close = () => sheet.current?.close();
  const item =
    "relative flex min-h-16 w-full flex-col items-center justify-center gap-1 text-[13px]";

  return (
    <>
      <nav
        aria-label="Administrare"
        className="on-water fixed inset-x-0 bottom-0 z-30 bg-[var(--water-mid)] pb-[env(safe-area-inset-bottom)] text-white lg:hidden"
      >
        <Wave className="absolute inset-x-0 bottom-full -mb-px h-3 text-[var(--water-mid)]" />
        <ul className="grid grid-cols-4">
          {ADMIN_SECTIONS.slice(0, 3).map(({ href, label, icon: Icon }) => {
            const active = isActiveSection(href, pathname);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`${item} ${active ? "font-bold text-[var(--color-neon)]" : ""}`}
                >
                  <Icon aria-hidden className="h-6 w-6" />
                  {label}
                  {href === "/admin/comenzi" && (
                    <WaitingCount
                      count={props.waiting}
                      className="absolute left-1/2 top-1 ml-1.5"
                    />
                  )}
                </Link>
              </li>
            );
          })}
          <li>
            <button type="button" onClick={() => sheet.current?.showModal()} className={item}>
              <Menu aria-hidden className="h-6 w-6" />
              Meniu
            </button>
          </li>
        </ul>
      </nav>

      <dialog
        ref={sheet}
        aria-label="Meniu"
        onClick={(e) => e.target === e.currentTarget && close()}
        className={`sheet sheet-right ${WATER}`}
      >
        <div className="flex min-h-full flex-col">
          <div className="flex items-center justify-between py-4 pl-6 pr-3">
            <Logo />
            <button
              type="button"
              onClick={close}
              aria-label="Închide meniul"
              className="flex h-12 w-12 items-center justify-center"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
          <MenuContent {...props} onNavigate={close} />
        </div>
      </dialog>
    </>
  );
}
