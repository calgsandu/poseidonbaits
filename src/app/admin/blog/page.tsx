import Link from "next/link";
import { and, count, desc, eq, ilike, type SQL } from "drizzle-orm";
import { Plus } from "lucide-react";
import { db } from "@/lib/db";
import { blogPosts } from "@/lib/db/schema";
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

const STATUS_LABEL: Record<
  string,
  { label: string; tone: "default" | "success" | "warning" }
> = {
  draft: { label: "Ciornă", tone: "warning" },
  published: { label: "Publicat", tone: "success" },
  archived: { label: "Arhivat", tone: "default" },
};

type Search = {
  q?: string;
  status?: string;
  page?: string;
};

export default async function AdminBlogPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);

  const conditions: SQL[] = [];
  if (sp.q) conditions.push(ilike(blogPosts.title, `%${sp.q}%`));
  if (
    sp.status === "draft" ||
    sp.status === "published" ||
    sp.status === "archived"
  ) {
    conditions.push(eq(blogPosts.status, sp.status));
  }

  const whereClause = conditions.length ? and(...conditions) : undefined;

  const [[{ n: total }], rows] = await Promise.all([
    db.select({ n: count() }).from(blogPosts).where(whereClause),
    db
      .select()
      .from(blogPosts)
      .where(whereClause)
      .orderBy(desc(blogPosts.updatedAt))
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE),
  ]);

  return (
    <div>
      <PageHeader
        title="Blog"
        description="Articole, ciorne și arhivă."
        action={
          <PrimaryLink href="/admin/blog/nou">
            <Plus className="h-4 w-4" />
            Articol nou
          </PrimaryLink>
        }
      />

      <FiltersBar
        basePath="/admin/blog"
        searchPlaceholder="Caută după titlu..."
        selects={[
          {
            key: "status",
            label: "Toate stările",
            options: [
              { value: "draft", label: "Ciornă" },
              { value: "published", label: "Publicat" },
              { value: "archived", label: "Arhivat" },
            ],
          },
        ]}
      />

      <Card className="p-0!">
        <div className="hidden overflow-x-auto md:block">
          <table className="min-w-full divide-y divide-black/5 text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-[0.18em] text-[var(--color-text-muted)]">
                <th className="px-5 py-3 font-semibold">Titlu</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Publicat</th>
                <th className="px-5 py-3 font-semibold">Actualizat</th>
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
                    Niciun articol găsit.
                  </td>
                </tr>
              )}
              {rows.map((p) => {
                const meta = STATUS_LABEL[p.status] ?? STATUS_LABEL.draft;
                return (
                  <tr key={p.id} className="hover:bg-[var(--color-surface)]/60">
                    <td className="px-5 py-3">
                      <p className="font-semibold">{p.title}</p>
                      <p className="text-xs text-[var(--color-text-muted)]">
                        {p.slug}
                      </p>
                    </td>
                    <td className="px-5 py-3">
                      <Badge tone={meta.tone}>{meta.label}</Badge>
                    </td>
                    <td className="px-5 py-3 text-[var(--color-text-muted)]">
                      {p.publishedAt
                        ? new Date(p.publishedAt).toLocaleDateString("ro-RO")
                        : "—"}
                    </td>
                    <td className="px-5 py-3 text-[var(--color-text-muted)]">
                      {new Date(p.updatedAt).toLocaleDateString("ro-RO")}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Link
                        href={`/admin/blog/${p.id}`}
                        className="text-sm font-semibold text-[var(--color-primary-light)] hover:underline"
                      >
                        Editează
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="divide-y divide-black/5 md:hidden">
          {rows.length === 0 && (
            <p className="px-5 py-8 text-center text-sm text-[var(--color-text-muted)]">
              Niciun articol găsit.
            </p>
          )}
          {rows.map((p) => {
            const meta = STATUS_LABEL[p.status] ?? STATUS_LABEL.draft;
            return (
              <Link
                key={p.id}
                href={`/admin/blog/${p.id}`}
                className="flex items-start justify-between gap-3 px-4 py-4"
              >
                <div className="min-w-0">
                  <p className="font-semibold">{p.title}</p>
                  <p className="truncate text-xs text-[var(--color-text-muted)]">
                    {p.slug}
                  </p>
                  <div className="mt-1.5">
                    <Badge tone={meta.tone}>{meta.label}</Badge>
                  </div>
                </div>
                <span className="shrink-0 text-xs text-[var(--color-text-muted)]">
                  {new Date(p.updatedAt).toLocaleDateString("ro-RO")}
                </span>
              </Link>
            );
          })}
        </div>

        <Pagination
          basePath="/admin/blog"
          page={page}
          pageSize={PAGE_SIZE}
          total={total}
          searchParams={{ q: sp.q, status: sp.status }}
        />
      </Card>
    </div>
  );
}
