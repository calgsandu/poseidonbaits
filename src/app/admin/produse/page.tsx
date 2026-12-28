import { requireAdmin } from "@/lib/auth/helpers";
import Link from "next/link";
import { and, asc, count, desc, eq, ilike, sql, type SQL } from "drizzle-orm";
import { Plus } from "lucide-react";
import { db } from "@/lib/db";
import {
  ATTENTION,
  highestPrice,
  lowestPrice,
  totalStock,
} from "@/lib/db/product-attention";
import { ProductThumb } from "@/components/shop/order-parts";
import { formatPrice } from "@/lib/format";
import { categories, productImages, products } from "@/lib/db/schema";
import {
  Badge,
  PageHeader,
  PrimaryLink,
} from "@/components/admin/ui";
import { FiltersBar } from "@/components/admin/filters-bar";
import { Pagination } from "@/components/admin/pagination";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 20;

type Search = {
  q?: string;
  category?: string;
  status?: string;
  page?: string;
};

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  await requireAdmin();
  const sp = await searchParams;
  const page = Math.max(1, Math.floor(Number(sp.page)) || 1);

  const conditions: SQL[] = [];
  if (sp.q) conditions.push(ilike(products.name, `%${sp.q}%`));
  if (sp.category) {
    const categoryId = Number(sp.category);
    if (Number.isFinite(categoryId)) {
      conditions.push(eq(products.categoryId, categoryId));
    }
  }
  if (sp.status === "active") conditions.push(eq(products.isActive, true));
  if (sp.status === "inactive") conditions.push(eq(products.isActive, false));
  if (sp.status === "featured") conditions.push(eq(products.isFeatured, true));
  if (sp.status && Object.hasOwn(ATTENTION, sp.status)) {
    conditions.push(ATTENTION[sp.status as keyof typeof ATTENTION]);
  }

  const whereClause = conditions.length ? and(...conditions) : undefined;
  const primaryImage = db
    .select({
      productId: productImages.productId,
      url: sql<string>`min(${productImages.url})`.as("primary_url"),
    })
    .from(productImages)
    .where(eq(productImages.isPrimary, true))
    .groupBy(productImages.productId)
    .as("primary_img");

  const [[{ n: total }], rows, cats] = await Promise.all([
    db.select({ n: count() }).from(products).where(whereClause),
    db
      .select({
        id: products.id,
        name: products.name,
        from: lowestPrice,
        to: highestPrice,
        stock: totalStock,
        isActive: products.isActive,
        isFeatured: products.isFeatured,
        categoryName: categories.name,
        imageUrl: primaryImage.url,
      })
      .from(products)
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .leftJoin(primaryImage, eq(primaryImage.productId, products.id))
      .where(whereClause)
      .orderBy(desc(products.createdAt))
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE),
    db
      .select({ id: categories.id, name: categories.name })
      .from(categories)
      .orderBy(asc(categories.name)),
  ]);

  // Editing a product comes back to this same list.
  const listParams = new URLSearchParams();
  for (const key of ["q", "category", "status", "page"] as const) {
    if (sp[key]) listParams.set(key, sp[key]);
  }
  const listQuery = listParams.size > 0 ? `?${listParams}` : "";

  return (
    <div>
      <PageHeader
        title="Produse"
        action={
          <PrimaryLink href="/admin/produse/nou">
            <Plus className="h-4 w-4" />
            Produs nou
          </PrimaryLink>
        }
      />

      <FiltersBar
        basePath="/admin/produse"
        searchPlaceholder="Caută un produs"
        selects={[
          {
            key: "category",
            label: "Toate categoriile",
            options: cats.map((c) => ({
              value: String(c.id),
              label: c.name,
            })),
          },
          {
            key: "status",
            label: "Toate stările",
            options: [
              { value: "active", label: "Doar active" },
              { value: "inactive", label: "Doar inactive" },
              { value: "featured", label: "Cele mai vândute" },
              { value: "stoc-mic", label: "Se termină" },
              { value: "fara-pret", label: "Pe site fără preț" },
              { value: "fara-poza", label: "Pe site fără poză" },
            ],
          },
        ]}
      />

      <div className="overflow-hidden rounded-2xl bg-white">
        {rows.length === 0 && (
          <p className="px-5 py-12 text-center text-[16px] text-[var(--color-text-muted)]">
            Niciun produs nu se potrivește.
          </p>
        )}
        <ul>
          {rows.map((p) => {
            const from = Number(p.from);
            const to = Number(p.to);
            return (
              <li
                key={p.id}
                className={`relative flex items-center gap-4 border-t border-[var(--color-line)] px-4 py-3 first:border-t-0 hover:bg-[var(--color-surface)] sm:px-5 ${p.isActive ? "" : "opacity-65"}`}
              >
                <ProductThumb imageUrl={p.imageUrl} />
                <div className="grid min-w-0 flex-1 items-center gap-x-6 gap-y-1 sm:grid-cols-[minmax(0,2fr)_1fr_1fr]">
                  <div className="min-w-0 leading-snug">
                    <Link
                      href={`/admin/produse/${p.id}${listQuery}`}
                      className="text-[17px] font-bold after:absolute after:inset-0"
                    >
                      {p.name}
                    </Link>
                    <p className="text-[15px] text-[var(--color-text-muted)]">
                      {p.categoryName ?? "Fără categorie"}
                    </p>
                  </div>
                  <p className="text-[16px] font-semibold">
                    {to <= 0
                      ? "Preț la cerere"
                      : `${from !== to ? "de la " : ""}${formatPrice(from)} lei`}
                    {p.stock !== null && (
                      <span
                        className={`ml-2 font-normal sm:ml-0 sm:block sm:text-[15px] ${
                          Number(p.stock) === 0
                            ? "text-rose-700"
                            : "text-[var(--color-text-muted)]"
                        }`}
                      >
                        {Number(p.stock) === 0 ? "epuizat" : `${p.stock} în stoc`}
                      </span>
                    )}
                  </p>
                  <p className="flex flex-wrap gap-1.5 sm:justify-end">
                    {!p.isActive && <Badge>Ascuns</Badge>}
                    {p.isFeatured && <Badge tone="info">Cel mai vândut</Badge>}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>

        <Pagination
          basePath="/admin/produse"
          page={page}
          pageSize={PAGE_SIZE}
          total={total}
          searchParams={{
            q: sp.q,
            category: sp.category,
            status: sp.status,
          }}
        />
      </div>
    </div>
  );
}
