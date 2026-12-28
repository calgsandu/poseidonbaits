import Link from "next/link";
import { firstParam, parseIdList, parsePage, parsePrice } from "@/lib/search-params";
import { notFound } from "next/navigation";
import { cache } from "react";
import { JsonLd } from "@/components/seo/json-ld";
import { FilterSidebar } from "@/components/shop/filter-sidebar";
import { ProductResults, ShopHeader } from "@/components/shop/shop-listing";
import { getBaitBehavior } from "@/lib/bait-behavior";
import {
  getCategoryBySlug,
  getCategoryFilters,
  getCategoryPriceBounds,
  getProductsByCategory,
  getSubcategories,
  getVisibleCategories,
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

  const category = await getCachedCategoryBySlug(slug);
  if (!category) notFound();

  // Fetch subcategories if this is a parent category
  const subcategories = await getSubcategories(category.id);
  const isParent = subcategories.length > 0;

  // Determine which category IDs to query
  // If subcat filter is active, only show that subcategory's products
  // If viewing a parent, show products from all subcategories + the parent itself
  const selectedSubcatSlug = firstParam(sp.subcat);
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

  const [filters, priceBounds, allCategories] = await Promise.all([
    getCategoryFilters(categoryIds),
    getCategoryPriceBounds(categoryIds),
    getVisibleCategories(),
  ]);
  const parent = allCategories.find((c) => c.id === category.parentId);
  const behavior = getBaitBehavior(category.slug);

  const optionValueIdsByType: Record<number, number[]> = {};
  for (const f of filters) {
    const ids = parseIdList(sp[`opt_${f.typeSlug}`]);
    if (ids.length > 0) optionValueIdsByType[f.typeId] = ids;
  }

  const page = parsePage(sp.page);
  const priceMin = parsePrice(sp.priceMin);
  const priceMax = parsePrice(sp.priceMax);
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
    return `/categorie/${slug}${s ? `?${s}` : ""}`;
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
    <div className="pb-24">
      <JsonLd data={buildCategoryBreadcrumbJsonLd(category)} />
      <ShopHeader
        crumbs={[
          { label: "Magazin", href: "/magazin" },
          ...(parent
            ? [{ label: parent.name, href: `/categorie/${parent.slug}` }]
            : []),
          { label: category.name },
        ]}
        title={category.name}
        imageUrl={category.imageUrl ?? parent?.imageUrl}
        text={
          category.description ||
          (behavior && `${behavior.title}. ${behavior.text}`)
        }
      >
        {isParent && (
          <nav aria-label="Subcategorii" className="mt-5 flex flex-wrap gap-2">
            {[{ slug: null, name: "Toate" }, ...subcategories].map((sub) => {
              const active = (selectedSubcatSlug ?? null) === sub.slug;
              return (
                <Link
                  key={sub.slug ?? "toate"}
                  href={subcatHref(sub.slug)}
                  scroll={false}
                  aria-current={active ? "true" : undefined}
                  className={`btn min-h-11 px-4 ${
                    active ? "btn-neon" : "bg-white/15 hover:bg-white/25"
                  }`}
                >
                  {sub.name}
                </Link>
              );
            })}
          </nav>
        )}
      </ShopHeader>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 pt-6 lg:grid-cols-[14.5rem_minmax(0,1fr)] lg:gap-10 lg:px-6 lg:pt-10">
        <FilterSidebar filters={filters} priceBounds={priceBounds} total={total} />
        <div>
          <ProductResults
            items={items}
            page={page}
            totalPages={totalPages}
            pageHref={pageHref}
            fallbackCategory={category.name}
            resetHref={`/categorie/${slug}`}
          />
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
