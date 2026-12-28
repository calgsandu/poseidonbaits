"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useRef, useState, useTransition } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import type { CategoryFilterType } from "@/lib/db/queries";

type CategoryFilterOption = { id: number; name: string; slug: string };

type Props = {
  filters: CategoryFilterType[];
  priceBounds: { min: number; max: number };
  categories?: CategoryFilterOption[];
  total: number;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

const RANGE =
  "pointer-events-none absolute inset-0 h-full w-full appearance-none bg-transparent [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:box-border [&::-moz-range-thumb]:h-6 [&::-moz-range-thumb]:w-6 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-[3px] [&::-moz-range-thumb]:border-[var(--color-primary)] [&::-moz-range-thumb]:bg-white [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-[3px] [&::-webkit-slider-thumb]:border-[var(--color-primary)] [&::-webkit-slider-thumb]:bg-white";

const FILTER_TITLE = "mb-2.5 text-[15px] font-bold";

export function FilterSidebar({ filters, priceBounds, categories, total }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();
  const sheet = useRef<HTMLDialogElement>(null);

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

  // The slider follows the address bar: back button, "clear filters".
  const range = `${initialMin}-${initialMax}`;
  const [synced, setSynced] = useState(range);
  if (synced !== range) {
    setSynced(range);
    setDraftMin(Math.min(initialMin, initialMax));
    setDraftMax(Math.max(initialMin, initialMax));
  }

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
    // The search words stay: they are not a filter.
    const search = searchParams.get("q");
    startTransition(() => {
      router.replace(search ? `?q=${encodeURIComponent(search)}` : "?", {
        scroll: false,
      });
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

  const priceSpan = priceBounds.max - priceBounds.min || 1;
  const commitMin = () =>
    updateParam("priceMin", draftMin <= priceBounds.min ? null : String(draftMin));
  const commitMax = () =>
    updateParam("priceMax", draftMax >= priceBounds.max ? null : String(draftMax));

  const sortSelect = (
    <select
      aria-label="Ordinea produselor"
      value={currentSort}
      onChange={(e) =>
        updateParam("sort", e.target.value === "featured" ? null : e.target.value)
      }
      className="field w-full lg:min-h-10 lg:py-1.5 lg:text-[15px]"
    >
      <option value="featured">Recomandate</option>
      <option value="price-asc">Cele mai ieftine</option>
      <option value="price-desc">Cele mai scumpe</option>
      <option value="newest">Cele mai noi</option>
    </select>
  );

  const content = (
    <div className="divide-y divide-[var(--color-primary)]/12 [&>*]:py-5 [&>*:first-child]:pt-0">
      {categories && categories.length > 0 && (
        <div role="group" aria-label="Categorii">
          <p className={FILTER_TITLE}>Categorii</p>
          <ul>
            {categories.map((c) => (
              <li key={c.id}>
                <label className="flex min-h-10 cursor-pointer items-center gap-3 text-[15px] has-[:checked]:font-bold">
                  <input
                    type="checkbox"
                    checked={selectedCategoryIds.has(c.id)}
                    onChange={() => toggleCategory(c.id)}
                    className="h-5 w-5 shrink-0"
                  />
                  {c.name}
                </label>
              </li>
            ))}
          </ul>
        </div>
      )}

      {filters.map((f) => (
        <div key={f.typeId} role="group" aria-label={f.typeName}>
          <p className={FILTER_TITLE}>{f.typeName}</p>
          <ul className="flex flex-wrap gap-2">
            {f.values.map((v) => (
              <li key={v.id}>
                <label className="chip min-h-9 px-3 py-1 text-sm">
                  <input
                    type="checkbox"
                    checked={selectedByType[f.typeId]?.has(v.id) ?? false}
                    onChange={() => toggleOption(f.typeSlug, v.id)}
                    className="sr-only"
                  />
                  {v.value}
                </label>
              </li>
            ))}
          </ul>
        </div>
      ))}

      {priceBounds.max > priceBounds.min && (
        <div role="group" aria-label="Preț">
          <p className={FILTER_TITLE}>
            Preț: {draftMin} – {draftMax} lei
          </p>
          <div className="relative h-11">
            <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-[var(--color-primary)]/15" />
            <div
              className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-[var(--color-primary)]"
              style={{
                left: `${((draftMin - priceBounds.min) / priceSpan) * 100}%`,
                width: `${((draftMax - draftMin) / priceSpan) * 100}%`,
              }}
            />
            <input
              type="range"
              aria-label="Preț minim"
              min={priceBounds.min}
              max={priceBounds.max}
              value={draftMin}
              onChange={(e) => setDraftMin(Math.min(Number(e.target.value), draftMax))}
              onPointerUp={commitMin}
              onKeyUp={commitMin}
              className={RANGE}
            />
            <input
              type="range"
              aria-label="Preț maxim"
              min={priceBounds.min}
              max={priceBounds.max}
              value={draftMax}
              onChange={(e) => setDraftMax(Math.max(Number(e.target.value), draftMin))}
              onPointerUp={commitMax}
              onKeyUp={commitMax}
              className={RANGE}
            />
          </div>
        </div>
      )}

      {hasActiveFilters && (
        <button type="button" onClick={resetAll} className="btn btn-line mt-5 w-full py-0!">
          Scoate filtrele
        </button>
      )}
    </div>
  );

  const count = `${total} ${total === 1 ? "produs" : "produse"}`;

  return (
    <div aria-busy={pending}>
      {/* Phone and tablet: one row, the filters open from the side. */}
      <div className="flex gap-2.5 lg:hidden">
        <button
          type="button"
          onClick={() => sheet.current?.showModal()}
          className="btn btn-line flex-1 px-3"
        >
          <SlidersHorizontal aria-hidden className="h-[18px] w-[18px]" />
          Filtre
          {activeFilterCount > 0 && (
            <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-[var(--color-primary)] px-1.5 text-[13px] text-white">
              {activeFilterCount}
              <span className="sr-only"> active</span>
            </span>
          )}
        </button>
        <div className="flex-[1.35]">{sortSelect}</div>
      </div>

      <aside className="hidden lg:block" aria-label="Filtre">
        <p className="mb-2 text-[15px] font-bold" role="status">
          {count}
        </p>
        <div className="mb-6">{sortSelect}</div>
        {content}
      </aside>

      <dialog
        ref={sheet}
        aria-label="Filtre"
        className="sheet sheet-right bg-white text-[var(--color-primary)] lg:hidden"
        onClick={(e) => {
          if (e.target === e.currentTarget) sheet.current?.close();
        }}
      >
        <div className="flex min-h-full flex-col">
          <div className="sticky top-0 z-10 flex items-center justify-between bg-white py-2 pl-5 pr-2">
            <h2 className="font-display pt-1 text-3xl uppercase leading-none">Filtre</h2>
            <button
              type="button"
              aria-label="Închide filtrele"
              onClick={() => sheet.current?.close()}
              className="flex h-11 w-11 items-center justify-center"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
          <div className="flex-1 px-5 pt-3">{content}</div>
          <div className="sticky bottom-0 bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-[0_-8px_20px_rgba(1,36,59,.08)]">
            <button
              type="button"
              onClick={() => sheet.current?.close()}
              className="btn btn-primary w-full"
            >
              {pending ? "Caut..." : `Arată ${count}`}
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
