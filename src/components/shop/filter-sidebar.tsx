"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { useAnimatedDisclosure } from "@/hooks/use-animated-disclosure";
import type { CategoryFilterType } from "@/lib/db/queries";

type CategoryFilterOption = { id: number; name: string; slug: string };

type Props = {
  filters: CategoryFilterType[];
  priceBounds: { min: number; max: number };
  categories?: CategoryFilterOption[];
};

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

export function FilterSidebar({ filters, priceBounds, categories }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();
  const [mobileOpen, setMobileOpen] = useState(false);
  const mobileDrawer = useAnimatedDisclosure(mobileOpen, 320);

  const currentPriceMin = searchParams.get("priceMin");
  const currentPriceMax = searchParams.get("priceMax");
  const currentSort = searchParams.get("sort") ?? "featured";
  const parsedPriceMin = currentPriceMin ? Number(currentPriceMin) : priceBounds.min;
  const parsedPriceMax = currentPriceMax ? Number(currentPriceMax) : priceBounds.max;
  const initialMin = Number.isFinite(parsedPriceMin)
    ? clamp(parsedPriceMin, priceBounds.min, priceBounds.max)
    : priceBounds.min;
  const initialMax = Number.isFinite(parsedPriceMax)
    ? clamp(parsedPriceMax, priceBounds.min, priceBounds.max)
    : priceBounds.max;
  const [draftMin, setDraftMin] = useState(Math.min(initialMin, initialMax));
  const [draftMax, setDraftMax] = useState(Math.max(initialMin, initialMax));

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

  useEffect(() => {
    setDraftMin(Math.min(initialMin, initialMax));
    setDraftMax(Math.max(initialMin, initialMax));
  }, [initialMax, initialMin]);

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

  const selectedCategoryIds = useMemo(() => {
    const raw = searchParams.get("cat");
    if (!raw) return new Set<number>();
    return new Set(
      raw
        .split(",")
        .map((s) => Number(s))
        .filter((n) => Number.isFinite(n) && n > 0),
    );
  }, [searchParams]);

  const toggleCategory = (categoryId: number) => {
    const current = new Set(selectedCategoryIds);
    if (current.has(categoryId)) current.delete(categoryId);
    else current.add(categoryId);
    updateParam("cat", current.size === 0 ? null : Array.from(current).join(","));
  };

  const hasActiveFilters =
    !!currentPriceMin ||
    !!currentPriceMax ||
    selectedCategoryIds.size > 0 ||
    filters.some((f) => searchParams.get(`opt_${f.typeSlug}`));

  const activeFilterCount =
    (currentPriceMin ? 1 : 0) +
    (currentPriceMax ? 1 : 0) +
    selectedCategoryIds.size +
    filters.reduce(
      (count, f) => count + (selectedByType[f.typeId]?.size ?? 0),
      0,
    );

  const content = (
    <div className="space-y-4">
      {hasActiveFilters && (
        <div className="flex items-center justify-between rounded-2xl border border-[var(--color-secondary)]/20 bg-[var(--color-secondary)]/8 px-4 py-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
              Filtre active
            </p>
            <p className="mt-1 text-sm font-semibold text-[var(--color-primary)]">
              {activeFilterCount} selectate
            </p>
          </div>
          <button
            type="button"
            onClick={resetAll}
            className="motion-press rounded-full border border-black/10 bg-white px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-primary)] hover:border-[var(--color-secondary)] hover:text-[var(--color-secondary)]"
          >
            Reset
          </button>
        </div>
      )}

      <section className="rounded-2xl border border-black/8 bg-white/90 p-4 shadow-sm">
        <h3 className="mb-3 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
          Sortare
        </h3>
        <select
          value={currentSort}
          onChange={(e) =>
            updateParam("sort", e.target.value === "featured" ? null : e.target.value)
          }
          className="w-full rounded-xl border border-black/10 bg-[var(--color-surface)] px-3 py-2.5 text-sm text-[var(--color-primary)] focus:border-[var(--color-secondary)] focus:outline-none"
        >
          <option value="featured">Recomandate</option>
          <option value="price-asc">Preț: crescător</option>
          <option value="price-desc">Preț: descrescător</option>
          <option value="newest">Cele mai noi</option>
        </select>
      </section>

      {priceBounds.max > 0 && (
        <section className="rounded-2xl border border-black/8 bg-white/90 p-4 shadow-sm">
          <h3 className="mb-3 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
            Preț (lei)
          </h3>
          <div className="rounded-xl bg-[var(--color-surface)] px-3 py-4">
            <div className="relative mx-1 h-6">
              <div className="absolute top-1/2 h-1 w-full -translate-y-1/2 rounded-full bg-black/8" />
              <div
                className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-[var(--color-primary)]"
                style={{
                  left: `${((draftMin - priceBounds.min) / (priceBounds.max - priceBounds.min || 1)) * 100}%`,
                  width: `${((draftMax - draftMin) / (priceBounds.max - priceBounds.min || 1)) * 100}%`,
                }}
              />
              <input
                type="range"
                min={priceBounds.min}
                max={priceBounds.max}
                step={1}
                value={draftMin}
                onChange={(e) => {
                  const value = Math.min(Number(e.target.value), draftMax);
                  setDraftMin(value);
                }}
                onPointerUp={() =>
                  updateParam(
                    "priceMin",
                    draftMin <= priceBounds.min ? null : String(draftMin),
                  )
                }
                onKeyUp={() =>
                  updateParam(
                    "priceMin",
                    draftMin <= priceBounds.min ? null : String(draftMin),
                  )
                }
                className="pointer-events-none absolute inset-0 w-full appearance-none bg-transparent [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-[var(--color-primary)] [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-sm [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-[var(--color-primary)] [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:box-border"
              />
              <input
                type="range"
                min={priceBounds.min}
                max={priceBounds.max}
                step={1}
                value={draftMax}
                onChange={(e) => {
                  const value = Math.max(Number(e.target.value), draftMin);
                  setDraftMax(value);
                }}
                onPointerUp={() =>
                  updateParam(
                    "priceMax",
                    draftMax >= priceBounds.max ? null : String(draftMax),
                  )
                }
                onKeyUp={() =>
                  updateParam(
                    "priceMax",
                    draftMax >= priceBounds.max ? null : String(draftMax),
                  )
                }
                className="pointer-events-none absolute inset-0 w-full appearance-none bg-transparent [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-[var(--color-primary)] [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-sm [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-[var(--color-primary)] [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:box-border"
              />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-black/10 bg-white px-3 py-2">
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                  Minim
                </p>
                <p className="mt-1 text-sm font-semibold text-[var(--color-primary)]">
                  {draftMin} lei
                </p>
              </div>
              <div className="rounded-xl border border-black/10 bg-white px-3 py-2">
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                  Maxim
                </p>
                <p className="mt-1 text-sm font-semibold text-[var(--color-primary)]">
                  {draftMax} lei
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {categories && categories.length > 0 && (
        <section className="rounded-2xl border border-black/8 bg-white/90 p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
              Categorii
            </h3>
            {selectedCategoryIds.size > 0 && (
              <span className="rounded-full bg-[var(--color-primary)] px-2 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-white">
                {selectedCategoryIds.size}
              </span>
            )}
          </div>
          <ul className="space-y-1.5">
            {categories.map((c) => {
              const checked = selectedCategoryIds.has(c.id);
              return (
                <li key={c.id}>
                  <label
                    className={`motion-press flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2 text-sm text-[var(--color-primary)] ${
                      checked
                        ? "border-[var(--color-primary)] bg-[var(--color-surface)]"
                        : "border-[var(--color-primary-light)]/40 hover:border-[var(--color-primary)] hover:bg-[var(--color-surface)]"
                    }`}
                  >
                    <span className="relative flex h-4 w-4 shrink-0 items-center justify-center">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleCategory(c.id)}
                        className="peer sr-only"
                      />
                      <span
                        className="h-4 w-4 rounded-[4px] border-2 bg-white transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--color-secondary)]"
                        style={{
                          borderColor: checked
                            ? "var(--color-primary)"
                            : "var(--color-primary-light)",
                        }}
                      />
                      <svg
                        viewBox="0 0 16 16"
                        className="pointer-events-none absolute h-3 w-3 text-[var(--color-primary)] opacity-0 transition peer-checked:opacity-100"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2.5}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M3 8.5l3.2 3.2L13 5" />
                      </svg>
                    </span>
                    <span className="leading-snug">{c.name}</span>
                  </label>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {filters.map((f) => (
        <section
          key={f.typeId}
          className="rounded-2xl border border-black/8 bg-white/90 p-4 shadow-sm"
        >
          <div className="mb-3 flex items-center justify-between gap-3">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
              {f.typeName}
            </h3>
            {(selectedByType[f.typeId]?.size ?? 0) > 0 && (
              <span className="rounded-full bg-[var(--color-primary)] px-2 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-white">
                {selectedByType[f.typeId]?.size}
              </span>
            )}
          </div>
          <ul className="space-y-1.5">
            {f.values.map((v) => {
              const checked = selectedByType[f.typeId]?.has(v.id) ?? false;
              return (
                <li key={v.id}>
                  <label
                    className={`motion-press flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2 text-sm text-[var(--color-primary)] ${
                      checked
                        ? "border-[var(--color-primary)] bg-[var(--color-surface)]"
                        : "border-[var(--color-primary-light)]/40 hover:border-[var(--color-primary)] hover:bg-[var(--color-surface)]"
                    }`}
                  >
                    <span className="relative flex h-4 w-4 shrink-0 items-center justify-center">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleOption(f.typeSlug, v.id)}
                        className="peer sr-only"
                      />
                      <span
                        className="h-4 w-4 rounded-[4px] border-2 bg-white transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--color-secondary)]"
                        style={{
                          borderColor: checked
                            ? "var(--color-primary)"
                            : "var(--color-primary-light)",
                        }}
                      />
                      <svg
                        viewBox="0 0 16 16"
                        className="pointer-events-none absolute h-3 w-3 text-[var(--color-primary)] opacity-0 transition peer-checked:opacity-100"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2.5}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M3 8.5l3.2 3.2L13 5" />
                      </svg>
                    </span>
                    <span className="leading-snug">{v.value}</span>
                  </label>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      {!hasActiveFilters && (
        <p className="px-1 text-xs text-[var(--color-text-muted)]">
          Selectează una sau mai multe opțiuni pentru a restrânge produsele.
        </p>
      )}
    </div>
  );

  return (
    <>
      {/* Mobile trigger */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        className="motion-press flex items-center gap-2 rounded-full bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold uppercase tracking-wider text-white shadow-sm lg:hidden"
      >
        <SlidersHorizontal className="h-4 w-4" />
        Filtrează
        {hasActiveFilters && (
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1.5 text-[10px] font-bold text-[var(--color-primary)]">
            {activeFilterCount}
          </span>
        )}
      </button>

      {/* Desktop sidebar */}
      <aside className="hidden w-[17rem] shrink-0 lg:block">
        <div className="sticky top-32">{content}</div>
      </aside>

      {/* Mobile drawer */}
      {mobileDrawer.shouldRender && (
        <div className="pointer-events-none fixed inset-0 z-50 lg:hidden">
          <div
            data-state={mobileDrawer.state}
            className="motion-overlay absolute inset-0 bg-black/60"
            onClick={() => setMobileOpen(false)}
          />
          <aside
            data-state={mobileDrawer.state}
            className="motion-drawer-left pointer-events-auto absolute left-0 top-0 flex h-full w-80 max-w-[90vw] flex-col bg-[var(--color-surface)] text-[var(--color-primary)] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-black/10 px-5 py-4">
              <h2 className="font-display text-lg uppercase">Filtre</h2>
              <button
                type="button"
                aria-label="Închide"
                onClick={() => setMobileOpen(false)}
                className="motion-press rounded-full p-1"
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
