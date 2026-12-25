import { requireAdmin } from "@/lib/auth/helpers";
import Link from "next/link";
import { and, asc, count, ilike, isNull, eq, type SQL } from "drizzle-orm";
import { Plus } from "lucide-react";
import { db } from "@/lib/db";
import { categories } from "@/lib/db/schema";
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
  parent?: string;
  visibility?: string;
  page?: string;
};

export default async function AdminCategoriesPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  await requireAdmin();
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);

  const conditions: SQL[] = [];
  if (sp.q) conditions.push(ilike(categories.name, `%${sp.q}%`));
  if (sp.parent === "root") {
    conditions.push(isNull(categories.parentId));
  } else if (sp.parent) {
    const parentId = Number(sp.parent);
    if (Number.isFinite(parentId)) {
      conditions.push(eq(categories.parentId, parentId));
    }
  }
  if (sp.visibility === "visible") {
    conditions.push(eq(categories.isVisible, true));
  } else if (sp.visibility === "hidden") {
    conditions.push(eq(categories.isVisible, false));
  }

  const whereClause = conditions.length ? and(...conditions) : undefined;

  const [[{ n: total }], rows, allCats] = await Promise.all([
    db.select({ n: count() }).from(categories).where(whereClause),
    db
      .select()
      .from(categories)
      .where(whereClause)
      .orderBy(asc(categories.sortOrder), asc(categories.name))
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE),
    db
      .select({ id: categories.id, name: categories.name })
      .from(categories)
      .orderBy(asc(categories.name)),
  ]);

  const byId = new Map(allCats.map((c) => [c.id, c]));

  return (
    <div>
      <PageHeader
        title="Categorii"
        description="Gestionează categoriile și subcategoriile catalogului."
        action={
          <PrimaryLink href="/admin/categorii/nou">
            <Plus className="h-4 w-4" />
            Categorie nouă
          </PrimaryLink>
        }
      />

      <FiltersBar
        basePath="/admin/categorii"
        searchPlaceholder="Caută după nume..."
        selects={[
          {
            key: "parent",
            label: "Orice părinte",
            options: [
              { value: "root", label: "Doar rădăcină" },
              ...allCats.map((c) => ({
                value: String(c.id),
                label: `Copii ai: ${c.name}`,
              })),
            ],
          },
          {
            key: "visibility",
            label: "Orice vizibilitate",
            options: [
              { value: "visible", label: "Vizibile" },
              { value: "hidden", label: "Ascunse" },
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
                <th className="px-5 py-3 font-semibold">Slug</th>
                <th className="px-5 py-3 font-semibold">Părinte</th>
                <th className="px-5 py-3 font-semibold">Ordine</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {rows.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-8 text-center text-sm text-[var(--color-text-muted)]"
                  >
                    Nicio categorie găsită.
                  </td>
                </tr>
              )}
              {rows.map((c) => (
                <tr key={c.id} className="hover:bg-[var(--color-surface)]/60">
                  <td className="px-5 py-3 font-semibold">{c.name}</td>
                  <td className="px-5 py-3 text-[var(--color-text-muted)]">
                    {c.slug}
                  </td>
                  <td className="px-5 py-3 text-[var(--color-text-muted)]">
                    {c.parentId ? byId.get(c.parentId)?.name ?? "—" : "—"}
                  </td>
                  <td className="px-5 py-3">{c.sortOrder}</td>
                  <td className="px-5 py-3">
                    <Badge tone={c.isVisible ? "success" : "default"}>
                      {c.isVisible ? "Vizibilă" : "Ascunsă"}
                    </Badge>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <Link
                      href={`/admin/categorii/${c.id}`}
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
              Nicio categorie găsită.
            </p>
          )}
          {rows.map((c) => (
            <Link
              key={c.id}
              href={`/admin/categorii/${c.id}`}
              className="flex items-start justify-between gap-3 px-4 py-4"
            >
              <div className="min-w-0">
                <p className="font-semibold">{c.name}</p>
                <p className="truncate text-xs text-[var(--color-text-muted)]">
                  {c.slug}
                  {c.parentId
                    ? ` · părinte: ${byId.get(c.parentId)?.name ?? "—"}`
                    : ""}
                </p>
                <div className="mt-1.5">
                  <Badge tone={c.isVisible ? "success" : "default"}>
                    {c.isVisible ? "Vizibilă" : "Ascunsă"}
                  </Badge>
                </div>
              </div>
              <span className="shrink-0 text-xs text-[var(--color-text-muted)]">
                #{c.sortOrder}
              </span>
            </Link>
          ))}
        </div>

        <Pagination
          basePath="/admin/categorii"
          page={page}
          pageSize={PAGE_SIZE}
          total={total}
          searchParams={{
            q: sp.q,
            parent: sp.parent,
            visibility: sp.visibility,
          }}
        />
      </Card>
    </div>
  );
}
