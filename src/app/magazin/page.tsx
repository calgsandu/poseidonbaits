import Link from "next/link";
import type { Metadata } from "next";
import { ProductCard, type ProductCardData } from "@/components/shop/product-card";
import { FilterSidebar } from "@/components/shop/filter-sidebar";
import {
  getShopPriceBounds,
  getShopProducts,
  getVisibleCategories,
  type ShopProductFilters,
} from "@/lib/db/queries";
import { canonical, openGraph, twitter } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Magazin",
  description:
    "Catalogul complet Poseidon Baits — pop-ups, wafters, boilies, pelete și aditivi testați în regim de competiție.",
  alternates: canonical("/magazin"),
  openGraph: openGraph("/magazin", {
    title: "Magazin Poseidon Baits",
    description:
      "Catalogul complet Poseidon Baits — pop-ups, wafters, boilies, pelete și aditivi testați în regim de competiție.",
  }),
  twitter: {
    ...twitter,
    title: "Magazin Poseidon Baits",
    description:
      "Catalogul complet Poseidon Baits — pop-ups, wafters, boilies, pelete și aditivi testați în regim de competiție.",
  },
};

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const PAGE_SIZE = 24;

function parseNumber(v: string | string[] | undefined): number | undefined {
  if (!v) return undefined;
  const raw = Array.isArray(v) ? v[0] : v;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? n : undefined;
}

function parseIdList(v: string | string[] | undefined): number[] {
  if (!v) return [];
  const raw = Array.isArray(v) ? v[0] : v;
  return raw
    .split(",")
    .map((s) => Number(s))
    .filter((n) => Number.isFinite(n) && n > 0);
}

function parseSort(
  v: string | string[] | undefined,
): ShopProductFilters["sort"] {
  const raw = Array.isArray(v) ? v[0] : v;
  if (raw === "price-asc" || raw === "price-desc" || raw === "newest") return raw;
  return "featured";
}

export default async function ShopPage({ searchParams }: PageProps) {
  const sp = await searchParams;

  const categoryIds = parseIdList(sp.cat);
  const page = parseNumber(sp.page) ?? 1;
  const priceMin = parseNumber(sp.priceMin);
  const priceMax = parseNumber(sp.priceMax);
  const sort = parseSort(sp.sort);
  const rawQuery = sp.q;
  const search = (Array.isArray(rawQuery) ? rawQuery[0] : rawQuery)?.trim() || undefined;

  const [allCategories, priceBounds, result] = await Promise.all([
    getVisibleCategories(),
    getShopPriceBounds(),
    getShopProducts({
      categoryIds: categoryIds.length > 0 ? categoryIds : undefined,
      priceMin,
      priceMax,
      search,
      sort,
      page,
      pageSize: PAGE_SIZE,
    }),
  ]);

  const { items, total } = result;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const baseParams = new URLSearchParams();
  for (const [k, v] of Object.entries(sp)) {
    if (k === "page" || v === undefined) continue;
    baseParams.set(k, Array.isArray(v) ? v[0]! : v);
  }
  const pageHref = (n: number) => {
    const p = new URLSearchParams(baseParams);
    if (n > 1) p.set("page", String(n));
    const s = p.toString();
    return s ? `?${s}` : "";
  };

  return (
    <div className="bg-[var(--color-surface)] text-[var(--color-primary)]">
      <div className="mx-auto max-w-7xl px-4 py-10 lg:px-6 lg:py-14">
        <nav className="mb-4 text-xs uppercase tracking-wider text-[var(--color-text-muted)]">
          <Link href="/" className="hover:text-[var(--color-primary)]">
            Acasă
          </Link>
          <span className="mx-2">/</span>
          <span>Magazin</span>
        </nav>

        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-4xl uppercase leading-none tracking-wide sm:text-5xl">
              Magazin
            </h1>
            {search ? (
              <p className="mt-3 max-w-2xl text-sm text-[var(--color-text-muted)]">
                Rezultate pentru{" "}
                <span className="font-semibold text-[var(--color-primary)]">
                  “{search}”
                </span>
                .{" "}
                <Link
                  href="/magazin"
                  className="font-semibold text-[var(--color-primary)] underline-offset-4 hover:underline"
                >
                  Anulează căutarea
                </Link>
              </p>
            ) : (
              <p className="mt-3 max-w-2xl text-sm text-[var(--color-text-muted)]">
                Catalogul complet cu toate produsele Poseidon Baits. Filtrează
                după categorie sau preț pentru a găsi rapid ce îți trebuie.
              </p>
            )}
          </div>
          <p className="text-sm text-[var(--color-text-muted)]">
            {total} {total === 1 ? "produs" : "produse"}
          </p>
        </div>

        <div className="mb-4 flex items-center justify-end gap-3 lg:hidden">
          <FilterSidebar
            filters={[]}
            priceBounds={priceBounds}
            categories={allCategories}
          />
        </div>

        <div className="flex gap-8">
          <div className="hidden lg:block">
            <FilterSidebar
              filters={[]}
              priceBounds={priceBounds}
              categories={allCategories}
            />
          </div>

          <div className="flex-1">
            {items.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-black/10 bg-white py-16 text-center">
                <p className="font-display text-xl uppercase tracking-wide">
                  Nu am găsit produse
                </p>
                <p className="mt-2 text-sm text-[var(--color-text-muted)]">
                  Încearcă să modifici filtrele sau revino mai târziu.
                </p>
              </div>
            ) : (
              <div className="motion-reveal-list grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 lg:gap-5 xl:grid-cols-4">
                {items.map((p) => {
                  const card: ProductCardData = {
                    id: p.id,
                    slug: p.slug,
                    name: p.name,
                    category: p.categoryName ?? "",
                    variantInfo: p.weight ?? undefined,
                    price: p.basePrice,
                    compareAtPrice: p.compareAtPrice ?? undefined,
                    image: p.imageUrl ?? "/backgroundcategorii.png",
                    isNew: p.isNew,
                    discountLabel: p.promotionLabel ?? undefined,
                    weight: p.weight ?? undefined,
                  };
                  return <ProductCard key={p.id} product={card} />;
                })}
              </div>
            )}

            {totalPages > 1 && (
              <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                  <Link
                    key={n}
                    href={pageHref(n)}
                    scroll={false}
                    className={`motion-press rounded-full px-4 py-2 text-sm font-semibold ${
                      n === page
                        ? "bg-[var(--color-primary)] text-white"
                        : "bg-white text-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-white"
                    }`}
                  >
                    {n}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
