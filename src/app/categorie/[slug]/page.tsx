import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { JsonLd } from "@/components/seo/json-ld";
import { ProductCard, type ProductCardData } from "@/components/shop/product-card";
import { FilterSidebar } from "@/components/shop/filter-sidebar";
import {
  getCategoryBySlug,
  getCategoryFilters,
  getCategoryPriceBounds,
  getProductsByCategory,
  getSubcategories,
  type CategoryProductFilters,
} from "@/lib/db/queries";
import {
  absoluteUrl,
  canonical,
  openGraph,
  truncateDescription,
  twitter,
} from "@/lib/seo";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const PAGE_SIZE = 24;
const getCachedCategoryBySlug = cache(getCategoryBySlug);

function buildCategoryBreadcrumbJsonLd(category: NonNullable<Awaited<ReturnType<typeof getCategoryBySlug>>>) {
  const items = [
    { name: "Acasă", url: absoluteUrl("/") },
    { name: "Magazin", url: absoluteUrl("/magazin") },
    { name: category.name, url: absoluteUrl(`/categorie/${category.slug}`) },
  ];

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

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

function parseString(v: string | string[] | undefined): string | undefined {
  if (!v) return undefined;
  return Array.isArray(v) ? v[0] : v;
}

export default async function CategoryPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const sp = await searchParams;

  const category = await getCachedCategoryBySlug(slug);
  if (!category) notFound();

  // Fetch subcategories if this is a parent category
  const subcategories = await getSubcategories(category.id);
  const isParent = subcategories.length > 0;

  // Determine which category IDs to query
  // If subcat filter is active, only show that subcategory's products
  // If viewing a parent, show products from all subcategories + the parent itself
  const selectedSubcatSlug = parseString(sp.subcat);
  let categoryIds: number[];

  if (isParent) {
    if (selectedSubcatSlug) {
      const sub = subcategories.find((s) => s.slug === selectedSubcatSlug);
      categoryIds = sub ? [sub.id] : [category.id, ...subcategories.map((s) => s.id)];
    } else {
      categoryIds = [category.id, ...subcategories.map((s) => s.id)];
    }
  } else {
    categoryIds = [category.id];
  }

  const [filters, priceBounds] = await Promise.all([
    getCategoryFilters(categoryIds),
    getCategoryPriceBounds(categoryIds),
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

  const { items, total } = await getProductsByCategory(categoryIds, {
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

  const subcatHref = (subcatSlug: string | null) => {
    const p = new URLSearchParams(baseParams);
    p.delete("page");
    if (subcatSlug) {
      p.set("subcat", subcatSlug);
    } else {
      p.delete("subcat");
    }
    const s = p.toString();
    return `/categorie/${slug}${s ? `?${s}` : ""}`;
  };

  return (
    <div className="bg-[var(--color-surface)] text-[var(--color-primary)]">
      <JsonLd data={buildCategoryBreadcrumbJsonLd(category)} />
      <div className="mx-auto max-w-7xl px-4 py-10 lg:px-6 lg:py-14">
        {/* Breadcrumb */}
        <nav className="mb-4 text-xs text-[var(--color-text-muted)]">
          <Link href="/" className="hover:text-[var(--color-primary)]">
            Acasă
          </Link>
          <span className="mx-2">/</span>
          {/* If this is a subcategory, show parent link */}
          {category.parentId && (
            <>
              {/* We don't have the parent slug here easily, but the breadcrumb still works */}
              <span>Categorie</span>
              <span className="mx-2">/</span>
            </>
          )}
          <span>{category.name}</span>
        </nav>

        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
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

        {/* Subcategory pills — only for parent categories */}
        {isParent && (
          <div className="mb-6 flex flex-wrap gap-2">
            <Link
              href={subcatHref(null)}
              className={`motion-press rounded-full px-4 py-1.5 text-sm font-semibold ${
                !selectedSubcatSlug
                  ? "bg-[var(--color-primary)] text-white"
                  : "bg-white text-[var(--color-primary)] border border-black/10 hover:border-[var(--color-primary)] hover:bg-[var(--color-primary)]/5"
              }`}
            >
              Toate
            </Link>
            {subcategories.map((sub) => (
              <Link
                key={sub.slug}
                href={subcatHref(sub.slug)}
                className={`motion-press rounded-full px-4 py-1.5 text-sm font-semibold ${
                  selectedSubcatSlug === sub.slug
                    ? "bg-[var(--color-primary)] text-white"
                    : "bg-white text-[var(--color-primary)] border border-black/10 hover:border-[var(--color-primary)] hover:bg-[var(--color-primary)]/5"
                }`}
              >
                {sub.name}
              </Link>
            ))}
          </div>
        )}

        {/* Mobile filter trigger */}
        <div className="mb-4 flex items-center justify-end gap-3 lg:hidden">
          <FilterSidebar filters={filters} priceBounds={priceBounds} />
        </div>

        <div className="flex gap-8">
          {/* Desktop sidebar */}
          <div className="hidden lg:block">
            <FilterSidebar filters={filters} priceBounds={priceBounds} />
          </div>

          {/* Product grid */}
          <div className="flex-1">
            {items.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-black/10 bg-white py-16 text-center">
                <p className="font-display text-xl uppercase tracking-wide">
                  Nu am găsit produse
                </p>
                <p className="mt-2 text-sm text-[var(--color-text-muted)]">
                  Încearcă alte filtre.
                </p>
              </div>
            ) : (
              <div className="motion-reveal-list grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 lg:gap-5 xl:grid-cols-4">
                {items.map((p) => {
                  const card: ProductCardData = {
                    id: p.id,
                    slug: p.slug,
                    name: p.name,
                    category: p.categoryName ?? category.name,
                    variantInfo: p.weight ?? undefined,
                    price: p.basePrice,
                    priceFrom: p.priceFrom,
                    compareAtPrice: p.compareAtPrice ?? undefined,
                    image: p.imageUrl ?? "/backgroundcategorii.webp",
                    isNew: p.isNew,
                    discountLabel: p.promotionLabel ?? undefined,
                    weight: p.weight ?? undefined,
                    variantId: p.variantId,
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

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const category = await getCachedCategoryBySlug(slug);
  if (!category) return { title: "Categorie — Poseidon Baits" };
  const title = category.seoTitle ?? category.name;
  const description = truncateDescription(
    category.seoDescription ?? category.description,
    `Produse din categoria ${category.name}.`,
  );
  const image = category.imageUrl ?? "/og/poseidon-og.png";

  return {
    title,
    description,
    alternates: canonical(`/categorie/${category.slug}`),
    openGraph: openGraph(`/categorie/${category.slug}`, {
      title,
      description,
      image,
    }),
    twitter: {
      ...twitter,
      title,
      description,
      images: [absoluteUrl(image)],
    },
  };
}
