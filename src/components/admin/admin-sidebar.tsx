"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Package,
  FolderTree,
  Layers,
  ShoppingBag,
  Users,
  FileText,
  Images,
  Settings,
  Menu,
  X,
} from "lucide-react";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/produse", label: "Produse", icon: Package },
  { href: "/admin/categorii", label: "Categorii", icon: FolderTree },
  { href: "/admin/variante", label: "Variante", icon: Layers },
  { href: "/admin/comenzi", label: "Comenzi", icon: ShoppingBag },
  { href: "/admin/utilizatori", label: "Utilizatori", icon: Users },
  { href: "/admin/blog", label: "Blog", icon: FileText },
  { href: "/admin/galerie", label: "Galerie", icon: Images },
  { href: "/admin/setari", label: "Setări", icon: Settings },
];

function NavList({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <nav className="flex-1 space-y-1 overflow-y-auto p-3">
      {NAV.map(({ href, label, icon: Icon, exact }) => {
        const active = exact
          ? pathname === href
          : pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
              active
                ? "bg-[var(--color-primary)] text-white"
                : "text-[var(--color-primary)] hover:bg-[var(--color-surface)]"
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-black/5 bg-white lg:flex">
      <div className="border-b border-black/5 px-6 py-6">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--color-primary-light)]">
          Poseidon Baits
        </p>
        <h1 className="mt-1 font-display text-2xl uppercase tracking-[0.05em] text-[var(--color-primary)]">
          Admin
        </h1>
      </div>

      <NavList pathname={pathname} />

      <div className="border-t border-black/5 px-6 py-4">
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

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-black/10 bg-white text-[var(--color-primary)] lg:hidden"
        aria-label="Deschide meniul"
      >
        <Menu className="h-5 w-5" />
      </button>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 flex w-72 max-w-[85%] flex-col bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-black/5 px-5 py-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--color-primary-light)]">
                  Poseidon Baits
                </p>
                <h1 className="mt-0.5 font-display text-xl uppercase tracking-[0.05em] text-[var(--color-primary)]">
                  Admin
                </h1>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Închide meniul"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[var(--color-primary)] hover:bg-[var(--color-surface)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <NavList pathname={pathname} onNavigate={() => setOpen(false)} />
            <div className="border-t border-black/5 px-5 py-4">
              <Link
                href="/"
                className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--color-text-muted)]"
              >
                ← Înapoi pe site
              </Link>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
