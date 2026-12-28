import Link from "next/link";
import { parseIdList, parsePage, parsePrice, parseSearch } from "@/lib/search-params";
import type { Metadata } from "next";
import { FilterSidebar } from "@/components/shop/filter-sidebar";
import { ProductResults, ShopHeader } from "@/components/shop/shop-listing";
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
  const page = parsePage(sp.page);
  const priceMin = parsePrice(sp.priceMin);
  const priceMax = parsePrice(sp.priceMax);
  const sort = parseSort(sp.sort);
  const search = parseSearch(sp.q);

  // Products sit in subcategories, so ticking a parent has to include them.
  const allCategories = await getVisibleCategories();
  const withChildren = [
    ...categoryIds,
    ...allCategories
      .filter((c) => c.parentId !== null && categoryIds.includes(c.parentId))
      .map((c) => c.id),
  ];

  const [priceBounds, result] = await Promise.all([
    getShopPriceBounds(),
    getShopProducts({
      categoryIds: withChildren.length > 0 ? withChildren : undefined,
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
    return s ? `/magazin?${s}` : "/magazin";
  };

  return (
    <div className="pb-16 lg:pb-20">
      <ShopHeader
        crumbs={[{ label: "Magazin" }]}
        title={search ? `„${search}”` : "Magazin"}
        imageUrl="/backgroundcategorii.webp"
        text={
          search ? (
            <>
              {total} {total === 1 ? "produs găsit" : "produse găsite"}.{" "}
              <Link href="/magazin" className="underline underline-offset-4">
                Arată tot magazinul
              </Link>
            </>
          ) : (
            "Toată nada noastră, de la pop-up la mixuri pentru PVA. O verificăm cu undița în mână."
          )
        }
      />
      <div className="mx-auto grid max-w-7xl gap-6 px-4 pt-6 lg:grid-cols-[14.5rem_minmax(0,1fr)] lg:gap-10 lg:px-6 lg:pt-10">
        <FilterSidebar
          filters={[]}
          priceBounds={priceBounds}
          categories={allCategories.filter((c) => c.parentId === null)}
          total={total}
        />
        <div>
          <ProductResults
            items={items}
            page={page}
            totalPages={totalPages}
            pageHref={pageHref}
            resetHref="/magazin"
          />
        </div>
      </div>
    </div>
  );
}
