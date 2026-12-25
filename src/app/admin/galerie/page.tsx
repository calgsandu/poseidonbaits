import { requireAdmin } from "@/lib/auth/helpers";
import Link from "next/link";
import { and, count, desc, eq, ilike, or, type SQL } from "drizzle-orm";
import { Plus } from "lucide-react";
import { db } from "@/lib/db";
import { catchesGallery } from "@/lib/db/schema";
import {
  Badge,
  Card,
  PageHeader,
  PrimaryLink,
} from "@/components/admin/ui";
import { FiltersBar } from "@/components/admin/filters-bar";
import { Pagination } from "@/components/admin/pagination";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 12;

type Search = {
  q?: string;
  featured?: string;
  page?: string;
};

export default async function AdminGalleryPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  await requireAdmin();
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);

  const conditions: SQL[] = [];
  if (sp.q) {
    const like = `%${sp.q}%`;
    const clause = or(
      ilike(catchesGallery.fishType, like),
      ilike(catchesGallery.caughtBy, like),
      ilike(catchesGallery.location, like),
    );
    if (clause) conditions.push(clause);
  }
  if (sp.featured === "yes") {
    conditions.push(eq(catchesGallery.isFeatured, true));
  } else if (sp.featured === "no") {
    conditions.push(eq(catchesGallery.isFeatured, false));
  }

  const whereClause = conditions.length ? and(...conditions) : undefined;

  const [[{ n: total }], rows] = await Promise.all([
    db.select({ n: count() }).from(catchesGallery).where(whereClause),
    db
      .select()
      .from(catchesGallery)
      .where(whereClause)
      .orderBy(desc(catchesGallery.sortOrder), desc(catchesGallery.createdAt))
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE),
  ]);

  return (
    <div>
      <PageHeader
        title="Galerie capturi"
        description="Fotografii de la clienți — vizibile pe homepage și pagina dedicată."
        action={
          <PrimaryLink href="/admin/galerie/nou">
            <Plus className="h-4 w-4" />
            Captură nouă
          </PrimaryLink>
        }
      />

      <FiltersBar
        basePath="/admin/galerie"
        searchPlaceholder="Caută după pește, pescar, locație..."
        selects={[
          {
            key: "featured",
            label: "Toate",
            options: [
              { value: "yes", label: "Pe homepage" },
              { value: "no", label: "Doar pe pagina de galerie" },
            ],
          },
        ]}
      />

      <Card>
        {rows.length === 0 ? (
          <p className="py-8 text-center text-sm text-[var(--color-text-muted)]">
            Nicio captură încă.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {rows.map((c) => (
              <Link
                key={c.id}
                href={`/admin/galerie/${c.id}`}
                className="group relative overflow-hidden rounded-xl border border-black/5 bg-[var(--color-surface)]"
              >
                <div className="aspect-square w-full overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={c.imageUrl}
                    alt={c.fishType ?? "Captură"}
                    className="motion-image h-full w-full object-cover group-hover:scale-[1.015]"
                  />
                </div>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-2 text-xs text-white">
                  <p className="font-semibold uppercase tracking-wider">
                    {c.fishType ?? "—"}
                  </p>
                  <p className="text-white/80">{c.weight ?? ""}</p>
                </div>
                {c.isFeatured && (
                  <div className="absolute left-2 top-2">
                    <Badge tone="info">Homepage</Badge>
                  </div>
                )}
              </Link>
            ))}
          </div>
        )}

        <div className="-mx-5 -mb-5 mt-5 sm:-mx-6 sm:-mb-6">
          <Pagination
            basePath="/admin/galerie"
            page={page}
            pageSize={PAGE_SIZE}
            total={total}
            searchParams={{ q: sp.q, featured: sp.featured }}
          />
        </div>
      </Card>
    </div>
  );
}
