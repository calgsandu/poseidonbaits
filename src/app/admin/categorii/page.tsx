import { asc, count, eq } from "drizzle-orm";
import { ChevronRight, Plus } from "lucide-react";
import Link from "next/link";
import { Badge, PageHeader, PrimaryLink } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth/helpers";
import { db } from "@/lib/db";
import { categories, products } from "@/lib/db/schema";

export const dynamic = "force-dynamic";

/** All of them, in menu order, each with the ones inside it. */
export default async function AdminCategoriesPage() {
  await requireAdmin();
  const rows = await db
    .select({
      id: categories.id,
      name: categories.name,
      parentId: categories.parentId,
      isVisible: categories.isVisible,
      products: count(products.id),
    })
    .from(categories)
    .leftJoin(products, eq(products.categoryId, categories.id))
    .groupBy(categories.id)
    .orderBy(asc(categories.sortOrder), asc(categories.name));

  const ids = new Set(rows.map((c) => c.id));
  const roots = rows.filter((c) => !c.parentId || !ids.has(c.parentId));

  function row(c: (typeof rows)[number], inside = false) {
    return (
      <Link
        href={`/admin/categorii/${c.id}`}
        className={`flex min-h-14 items-center gap-3 border-t border-[var(--color-line)] pr-4 hover:bg-[var(--color-surface)] sm:pr-5 ${
          inside ? "pl-10 text-[16px] sm:pl-12" : "pl-5 text-[17px] font-bold"
        }`}
      >
        {c.name}
        {!c.isVisible && <Badge>Ascunsă</Badge>}
        <span className="ml-auto shrink-0 text-[15px] font-normal text-[var(--color-text-muted)]">
          {c.products > 0 && `${c.products} ${c.products === 1 ? "produs" : "produse"}`}
        </span>
        <ChevronRight aria-hidden className="h-4 w-4 shrink-0" />
      </Link>
    );
  }

  return (
    <div>
      <PageHeader
        title="Categorii"
        action={
          <PrimaryLink href="/admin/categorii/nou">
            <Plus className="h-4 w-4" />
            Categorie nouă
          </PrimaryLink>
        }
      />
      <ul className="-mt-px overflow-hidden rounded-2xl bg-white">
        {roots.map((root) => (
          <li key={root.id}>
            {row(root)}
            <ul>
              {rows
                .filter((c) => c.parentId === root.id)
                .map((c) => (
                  <li key={c.id}>{row(c, true)}</li>
                ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}
