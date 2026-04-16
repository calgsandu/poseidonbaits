"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import type { CategoryFilterType } from "@/lib/db/queries";

type Props = {
  filters: CategoryFilterType[];
  priceBounds: { min: number; max: number };
};

export function FilterSidebar({ filters, priceBounds }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();
  const [mobileOpen, setMobileOpen] = useState(false);

  const currentPriceMin = searchParams.get("priceMin");
  const currentPriceMax = searchParams.get("priceMax");
  const currentSort = searchParams.get("sort") ?? "featured";

  const selectedByType = useMemo(() => {
    const map: Record<number, Set<number>> = {};
    for (const f of filters) {
      const raw = searchParams.get(`opt_${f.typeSlug}`);
      if (!raw) continue;
      map[f.typeId] = new Set(
        raw
          .split(",")
          .map((s) => Number(s))
          .filter((n) => Number.isFinite(n)),
      );
    }
    return map;
  }, [filters, searchParams]);

  const updateParam = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value === null || value === "") {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    params.delete("page");
    startTransition(() => {
      router.replace(`?${params.toString()}`, { scroll: false });
    });
  };

  const toggleOption = (typeSlug: string, valueId: number) => {
    const key = `opt_${typeSlug}`;
    const raw = searchParams.get(key);
    const current = new Set(
      raw
        ? raw
            .split(",")
            .map((s) => Number(s))
            .filter((n) => Number.isFinite(n))
        : [],
    );
    if (current.has(valueId)) current.delete(valueId);
    else current.add(valueId);
    updateParam(key, current.size === 0 ? null : Array.from(current).join(","));
  };

  const resetAll = () => {
    startTransition(() => {
      router.replace("?", { scroll: false });
    });
  };

  const hasActiveFilters =
    !!currentPriceMin ||
    !!currentPriceMax ||
    filters.some((f) => searchParams.get(`opt_${f.typeSlug}`));

  const content = (
    <div className="space-y-6">
      <div>
        <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
          Sortare
        </h3>
        <select
          value={currentSort}
          onChange={(e) =>
            updateParam("sort", e.target.value === "featured" ? null : e.target.value)
          }
          className="w-full rounded-lg border border-black/10 bg-white px-3 py-2 text-sm text-[var(--color-primary)] focus:border-[var(--color-secondary)] focus:outline-none"
        >
          <option value="featured">Recomandate</option>
          <option value="price-asc">Preț: crescător</option>
          <option value="price-desc">Preț: descrescător</option>
          <option value="newest">Cele mai noi</option>
        </select>
      </div>

      {priceBounds.max > 0 && (
        <div>
          <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
            Preț (lei)
          </h3>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={0}
              placeholder={String(priceBounds.min)}
              defaultValue={currentPriceMin ?? ""}
              onBlur={(e) => updateParam("priceMin", e.target.value || null)}
              className="w-full rounded-lg border border-black/10 bg-white px-3 py-2 text-sm text-[var(--color-primary)] focus:border-[var(--color-secondary)] focus:outline-none"
            />
            <span className="text-[var(--color-text-muted)]">—</span>
            <input
              type="number"
              min={0}
              placeholder={String(priceBounds.max)}
              defaultValue={currentPriceMax ?? ""}
              onBlur={(e) => updateParam("priceMax", e.target.value || null)}
              className="w-full rounded-lg border border-black/10 bg-white px-3 py-2 text-sm text-[var(--color-primary)] focus:border-[var(--color-secondary)] focus:outline-none"
            />
          </div>
        </div>
      )}

      {filters.map((f) => (
        <div key={f.typeId}>
          <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
            {f.typeName}
          </h3>
          <ul className="space-y-2">
            {f.values.map((v) => {
              const checked = selectedByType[f.typeId]?.has(v.id) ?? false;
              return (
                <li key={v.id}>
                  <label className="flex cursor-pointer items-center gap-2 text-sm text-[var(--color-primary)]">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleOption(f.typeSlug, v.id)}
                      className="h-4 w-4 rounded border-black/20 text-[var(--color-secondary)] focus:ring-[var(--color-secondary)]"
                    />
                    <span>{v.value}</span>
                  </label>
                </li>
              );
            })}
          </ul>
        </div>
      ))}

      {hasActiveFilters && (
        <button
          type="button"
          onClick={resetAll}
          className="w-full rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-semibold uppercase tracking-wider text-[var(--color-primary)] transition hover:border-[var(--color-secondary)] hover:text-[var(--color-secondary)]"
        >
          Resetează filtre
        </button>
      )}
    </div>
  );

  return (
    <>
      {/* Mobile trigger */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        className="flex items-center gap-2 rounded-full bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold uppercase tracking-wider text-white lg:hidden"
      >
        <SlidersHorizontal className="h-4 w-4" />
        Filtrează
      </button>

      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-32">{content}</div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute right-0 top-0 flex h-full w-80 max-w-[90vw] flex-col bg-white text-[var(--color-primary)] shadow-2xl">
            <div className="flex items-center justify-between border-b border-black/10 px-5 py-4">
              <h2 className="font-display text-lg uppercase">Filtre</h2>
              <button
                type="button"
                aria-label="Închide"
                onClick={() => setMobileOpen(false)}
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-5">{content}</div>
          </aside>
        </div>
      )}
    </>
  );
}
