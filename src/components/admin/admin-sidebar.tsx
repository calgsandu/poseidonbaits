"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  LayoutDashboard,
  Package,
  FolderTree,
  Layers,
  ShoppingBag,
  Users,
  FileText,
  Images,
  Info,
  Settings,
  Menu,
  X,
} from "lucide-react";
import { useAnimatedDisclosure } from "@/hooks/use-animated-disclosure";

type NavItem = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  exact?: boolean;
};

const NAV_SECTIONS: { title: string | null; items: NavItem[] }[] = [
  {
    title: null,
    items: [
      { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
    ],
  },
  {
    title: "Catalog",
    items: [
      { href: "/admin/produse", label: "Produse", icon: Package },
      { href: "/admin/categorii", label: "Categorii", icon: FolderTree },
      { href: "/admin/variante", label: "Variante", icon: Layers },
    ],
  },
  {
    title: "Vânzări",
    items: [
      { href: "/admin/comenzi", label: "Comenzi", icon: ShoppingBag },
      { href: "/admin/utilizatori", label: "Utilizatori", icon: Users },
    ],
  },
  {
    title: "Conținut",
    items: [
      { href: "/admin/blog", label: "Blog", icon: FileText },
      { href: "/admin/galerie", label: "Galerie", icon: Images },
      { href: "/admin/despre-noi", label: "Despre noi", icon: Info },
    ],
  },
  {
    title: "Sistem",
    items: [
      { href: "/admin/setari", label: "Setări", icon: Settings },
    ],
  },
];

function NavList({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <nav className="min-h-0 flex-1 space-y-5 overflow-y-auto px-3 py-4">
      {NAV_SECTIONS.map((section, idx) => (
        <div key={section.title ?? `section-${idx}`} className="space-y-1">
          {section.title && (
            <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-[0.22em] text-[var(--color-text-muted)]">
              {section.title}
            </p>
          )}
          {section.items.map(({ href, label, icon: Icon, exact }) => {
            const active = exact
              ? pathname === href
              : pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                onClick={onNavigate}
                className={`motion-press group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold ${
                  active
                    ? "bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-light)] text-white shadow-sm"
                    : "text-[var(--color-primary)] hover:bg-[var(--color-surface)]"
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? "" : "opacity-70 group-hover:opacity-100"}`} />
                {label}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-[var(--color-primary)]/10 bg-white lg:flex">
      <div className="border-b border-[var(--color-primary)]/10 px-6 py-6">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--color-primary-light)]">
          Poseidon Baits
        </p>
        <h1 className="mt-1 font-display text-2xl uppercase tracking-[0.05em] text-[var(--color-primary)]">
          Admin
        </h1>
      </div>

      <NavList pathname={pathname} />

      <div className="border-t border-[var(--color-primary)]/10 px-6 py-4">
        <Link
          href="/"
          className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--color-text-muted)] hover:text-[var(--color-primary)]"
        >
          ← Înapoi pe site
        </Link>
      </div>
    </aside>
  );
}

export function AdminMobileMenu() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const drawerState = useAnimatedDisclosure(open, 280);

  useEffect(() => {
    const timeout = window.setTimeout(() => setMounted(true), 0);
    return () => window.clearTimeout(timeout);
  }, []);

  useEffect(() => {
    const timeout = window.setTimeout(() => setOpen(false), 0);
    return () => window.clearTimeout(timeout);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  const drawer = drawerState.shouldRender ? (
    <div className="pointer-events-none fixed inset-0 z-[100] lg:hidden">
      <button
        type="button"
        aria-label="Închide meniul"
        onClick={() => setOpen(false)}
        data-state={drawerState.state}
        className="motion-overlay absolute inset-0 h-full w-full cursor-default bg-black/50 backdrop-blur-[2px]"
      />
      <aside
        data-state={drawerState.state}
        className="motion-drawer-left pointer-events-auto fixed left-0 top-0 flex h-dvh w-72 max-w-[85vw] flex-col bg-white shadow-2xl"
        style={{ paddingTop: "env(safe-area-inset-top)" }}
      >
        <div className="flex shrink-0 items-center justify-between border-b border-[var(--color-primary)]/10 px-5 py-4">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--color-primary-light)]">
              Poseidon Baits
            </p>
            <h1 className="mt-0.5 font-display text-lg uppercase tracking-[0.05em] text-[var(--color-primary)]">
              Admin
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Închide meniul"
            className="motion-press inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[var(--color-primary)] hover:bg-[var(--color-surface)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <NavList pathname={pathname} onNavigate={() => setOpen(false)} />
        <div
          className="shrink-0 border-t border-[var(--color-primary)]/10 px-5 py-4"
          style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}
        >
          <Link
            href="/"
            onClick={() => setOpen(false)}
            className="motion-press text-xs font-semibold uppercase tracking-[0.24em] text-[var(--color-text-muted)] hover:text-[var(--color-primary)]"
          >
            ← Înapoi pe site
          </Link>
        </div>
      </aside>
    </div>
  ) : null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="motion-press inline-flex h-10 w-10 items-center justify-center rounded-xl border border-black/10 bg-white text-[var(--color-primary)] lg:hidden"
        aria-label="Deschide meniul"
      >
        <Menu className="h-5 w-5" />
      </button>
      {mounted && drawer ? createPortal(drawer, document.body) : null}
    </>
  );
}
