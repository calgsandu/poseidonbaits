"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { findSitePage } from "@/lib/site-pages";

const SEGMENT_LABELS: Record<string, string> = {
  admin: "Admin",
  produse: "Produse",
  categorii: "Categorii",
  variante: "Variante",
  comenzi: "Comenzi",
  utilizatori: "Utilizatori",
  blog: "Blog",
  galerie: "Galerie",
  pagini: "Pagini",
  setari: "Setări",
  nou: "Adaugă",
};

function labelFor(segment: string, index: number, all: string[]): string {
  if (SEGMENT_LABELS[segment]) return SEGMENT_LABELS[segment];
  // UUIDs / ids — show short form
  if (/^[0-9a-f-]{8,}$/i.test(segment) || /^\d+$/.test(segment)) {
    const parent = all[index - 1];
    if (parent === "produse" || parent === "blog") return "Editare";
    if (parent === "comenzi") return "Detalii";
    if (parent === "utilizatori") return "Profil";
    return "Detalii";
  }
  return findSitePage(segment)?.title ?? decodeURIComponent(segment);
}

export function AdminBreadcrumbs() {
  const pathname = usePathname();
  const parts = pathname.split("/").filter(Boolean);
  if (parts[0] !== "admin") return null;

  const crumbs = parts.map((seg, i) => ({
    label: labelFor(seg, i, parts),
    href: "/" + parts.slice(0, i + 1).join("/"),
  }));

  if (crumbs.length === 1) {
    crumbs[0] = { label: "Dashboard", href: "/admin" };
  }

  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-xs text-[var(--color-text-muted)]">
      {crumbs.map((c, i) => {
        const isLast = i === crumbs.length - 1;
        return (
          <span key={c.href} className="flex items-center gap-1">
            {i > 0 && <ChevronRight className="h-3 w-3 opacity-60" />}
            {isLast ? (
              <span className="font-semibold text-[var(--color-primary)]">
                {c.label}
              </span>
            ) : (
              <Link
                href={c.href}
                className="transition hover:text-[var(--color-primary)]"
              >
                {c.label}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}
