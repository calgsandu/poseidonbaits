import { requireAdmin } from "@/lib/auth/helpers";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { PageHeader } from "@/components/admin/ui";
import { getSitePagesUpdatedAt, pageKey } from "@/lib/db/site-pages";
import { SITE_PAGES } from "@/lib/site-pages";

export const dynamic = "force-dynamic";

export default async function AdminSitePagesPage() {
  await requireAdmin();
  const updatedAt = await getSitePagesUpdatedAt();

  return (
    <div>
      <PageHeader
        title="Pagini"
        description="Textele paginilor de pe site. Alege una ca să o modifici."
      />
      <ul className="divide-y divide-[var(--color-primary)]/8 overflow-hidden rounded-2xl border border-[var(--color-primary)]/10 bg-white">
        {SITE_PAGES.map(({ slug, title }) => {
          const date = updatedAt.get(pageKey(slug));
          return (
            <li key={slug}>
              <Link
                href={`/admin/pagini/${slug}`}
                className="flex items-center justify-between gap-3 px-5 py-4 transition hover:bg-[var(--color-surface)] sm:px-6"
              >
                <span>
                  <span className="block text-sm font-semibold">{title}</span>
                  <span className="mt-0.5 block text-xs text-[var(--color-text-muted)]">
                    {date
                      ? `Modificată pe ${date.toLocaleString("ro-RO", {
                          dateStyle: "medium",
                          timeStyle: "short",
                          timeZone: "Europe/Chisinau",
                        })}`
                      : "Text inițial, nemodificat"}
                  </span>
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 opacity-60" />
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
