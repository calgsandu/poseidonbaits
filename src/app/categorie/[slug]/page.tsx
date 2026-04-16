import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard, type ProductCardData } from "@/components/shop/product-card";
import { FilterSidebar } from "@/components/shop/filter-sidebar";
import {
  getCategoryBySlug,
  getCategoryFilters,
  getCategoryPriceBounds,
  getProductsByCategory,
  type CategoryProductFilters,
} from "@/lib/db/queries";

type PageProps = {
  params: Promise<{ slug: string }>;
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
): CategoryProductFilters["sort"] {
  const raw = Array.isArray(v) ? v[0] : v;
  if (raw === "price-asc" || raw === "price-desc" || raw === "newest") return raw;
  return "featured";
}

export default async function CategoryPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const sp = await searchParams;

  const category = await getCategoryBySlug(slug);
  if (!category) notFound();

  const [filters, priceBounds] = await Promise.all([
    getCategoryFilters(category.id),
    getCategoryPriceBounds(category.id),
  ]);

  const optionValueIdsByType: Record<number, number[]> = {};
  for (const f of filters) {
    const ids = parseIdList(sp[`opt_${f.typeSlug}`]);
    if (ids.length > 0) optionValueIdsByType[f.typeId] = ids;
  }

  const page = parseNumber(sp.page) ?? 1;
  const priceMin = parseNumber(sp.priceMin);
  const priceMax = parseNumber(sp.priceMax);
  const sort = parseSort(sp.sort);

  const { items, total } = await getProductsByCategory(category.id, {
    priceMin,
    priceMax,
    optionValueIdsByType,
    sort,
    page,
    pageSize: PAGE_SIZE,
  });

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
          <span>{category.name}</span>
        </nav>

        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-4xl uppercase leading-none tracking-wide sm:text-5xl">
              {category.name}
            </h1>
            {category.description && (
              <p className="mt-3 max-w-2xl text-sm text-[var(--color-text-muted)]">
                {category.description}
              </p>
            )}
          </div>
          <p className="text-sm text-[var(--color-text-muted)]">
            {total} {total === 1 ? "produs" : "produse"}
          </p>
        </div>

        <div className="mb-4 flex items-center justify-between gap-3 lg:hidden">
          <FilterSidebar filters={filters} priceBounds={priceBounds} />
        </div>

        <div className="flex gap-8">
          <div className="hidden lg:block">
            <FilterSidebar filters={filters} priceBounds={priceBounds} />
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
              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 lg:gap-5 xl:grid-cols-4">
                {items.map((p) => {
                  const card: ProductCardData = {
                    id: p.id,
                    slug: p.slug,
                    name: p.name,
                    category: p.categoryName ?? category.name,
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
                    className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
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

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) return { title: "Categorie — Poseidon Baits" };
  return {
    title: category.seoTitle ?? `${category.name} — Poseidon Baits`,
    description:
      category.seoDescription ??
      category.description ??
      `Produse din categoria ${category.name}.`,
  };
}
