import Link from "next/link";
import { and, asc, count, desc, eq, ilike, type SQL } from "drizzle-orm";
import { Plus } from "lucide-react";
import { db } from "@/lib/db";
import { categories, products } from "@/lib/db/schema";
import {
  Badge,
  Card,
  PageHeader,
  PrimaryLink,
} from "@/components/admin/ui";
import { FiltersBar } from "@/components/admin/filters-bar";
import { Pagination } from "@/components/admin/pagination";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 10;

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
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);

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

  const whereClause = conditions.length ? and(...conditions) : undefined;

  const [[{ n: total }], rows, cats] = await Promise.all([
    db.select({ n: count() }).from(products).where(whereClause),
    db
      .select({
        id: products.id,
        name: products.name,
        slug: products.slug,
        basePrice: products.basePrice,
        isActive: products.isActive,
        isFeatured: products.isFeatured,
        categoryName: categories.name,
        createdAt: products.createdAt,
      })
      .from(products)
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .where(whereClause)
      .orderBy(desc(products.createdAt))
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE),
    db
      .select({ id: categories.id, name: categories.name })
      .from(categories)
      .orderBy(asc(categories.name)),
  ]);

  return (
    <div>
      <PageHeader
        title="Produse"
        description="Gestionează catalogul, variantele și prețurile."
        action={
          <PrimaryLink href="/admin/produse/nou">
            <Plus className="h-4 w-4" />
            Produs nou
          </PrimaryLink>
        }
      />

      <FiltersBar
        basePath="/admin/produse"
        searchPlaceholder="Caută după nume..."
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
              { value: "featured", label: "Bestseller" },
            ],
          },
        ]}
      />

      <Card className="p-0!">
        <div className="hidden overflow-x-auto md:block">
          <table className="min-w-full divide-y divide-black/5 text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-[0.18em] text-[var(--color-text-muted)]">
                <th className="px-5 py-3 font-semibold">Nume</th>
                <th className="px-5 py-3 font-semibold">Categorie</th>
                <th className="px-5 py-3 font-semibold">Preț</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {rows.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-8 text-center text-sm text-[var(--color-text-muted)]"
                  >
                    Niciun produs găsit.
                  </td>
                </tr>
              )}
              {rows.map((p) => (
                <tr key={p.id} className="hover:bg-[var(--color-surface)]/60">
                  <td className="px-5 py-3">
                    <p className="font-semibold">{p.name}</p>
                    <p className="text-xs text-[var(--color-text-muted)]">
                      {p.slug}
                    </p>
                  </td>
                  <td className="px-5 py-3 text-[var(--color-text-muted)]">
                    {p.categoryName ?? "—"}
                  </td>
                  <td className="px-5 py-3 font-semibold">
                    {Number(p.basePrice).toFixed(2)} lei
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex flex-wrap gap-1">
                      <Badge tone={p.isActive ? "success" : "default"}>
                        {p.isActive ? "Activ" : "Inactiv"}
                      </Badge>
                      {p.isFeatured && <Badge tone="info">Bestseller</Badge>}
                    </div>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <Link
                      href={`/admin/produse/${p.id}`}
                      className="text-sm font-semibold text-[var(--color-primary-light)] hover:underline"
                    >
                      Editează
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="divide-y divide-black/5 md:hidden">
          {rows.length === 0 && (
            <p className="px-5 py-8 text-center text-sm text-[var(--color-text-muted)]">
              Niciun produs găsit.
            </p>
          )}
          {rows.map((p) => (
            <Link
              key={p.id}
              href={`/admin/produse/${p.id}`}
              className="flex items-start justify-between gap-3 px-4 py-4"
            >
              <div className="min-w-0">
                <p className="font-semibold">{p.name}</p>
                <p className="truncate text-xs text-[var(--color-text-muted)]">
                  {p.categoryName ?? "—"} · {p.slug}
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  <Badge tone={p.isActive ? "success" : "default"}>
                    {p.isActive ? "Activ" : "Inactiv"}
                  </Badge>
                  {p.isFeatured && <Badge tone="info">Bestseller</Badge>}
                </div>
              </div>
              <span className="shrink-0 font-semibold">
                {Number(p.basePrice).toFixed(2)} lei
              </span>
            </Link>
          ))}
        </div>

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
      </Card>
    </div>
  );
}
