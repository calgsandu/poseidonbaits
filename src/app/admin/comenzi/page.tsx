import { requireAdmin } from "@/lib/auth/helpers";
import Link from "next/link";
import { and, count, desc, eq, ilike, or, type SQL } from "drizzle-orm";
import { db } from "@/lib/db";
import { neonAuthUsers, orderStatusEnum, orders } from "@/lib/db/schema";
import { Badge, Card, PageHeader } from "@/components/admin/ui";
import { FiltersBar } from "@/components/admin/filters-bar";
import { OrdersExportButton } from "@/components/admin/orders-export";
import { Pagination } from "@/components/admin/pagination";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 10;

const STATUS_META: Record<
  string,
  { label: string; tone: "default" | "success" | "warning" | "danger" | "info" }
> = {
  pending: { label: "În așteptare", tone: "warning" },
  confirmed: { label: "Confirmată", tone: "info" },
  processing: { label: "În procesare", tone: "info" },
  shipped: { label: "Expediată", tone: "info" },
  delivered: { label: "Livrată", tone: "success" },
  cancelled: { label: "Anulată", tone: "default" },
  refunded: { label: "Rambursată", tone: "danger" },
};

type Search = {
  q?: string;
  status?: string;
  page?: string;
};

export default async function AdminOrdersPage({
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
      ilike(orders.orderNumber, like),
      ilike(orders.shippingName, like),
      ilike(orders.guestEmail, like),
    );
    if (clause) conditions.push(clause);
  }
  if (sp.status && orderStatusEnum.enumValues.includes(sp.status as never)) {
    conditions.push(
      eq(orders.status, sp.status as (typeof orderStatusEnum.enumValues)[number]),
    );
  }

  const whereClause = conditions.length ? and(...conditions) : undefined;

  const [[{ n: total }], rows] = await Promise.all([
    db.select({ n: count() }).from(orders).where(whereClause),
    db
      .select({
        id: orders.id,
        orderNumber: orders.orderNumber,
        status: orders.status,
        total: orders.total,
        currency: orders.currency,
        shippingName: orders.shippingName,
        guestEmail: orders.guestEmail,
        userName: neonAuthUsers.name,
        userEmail: neonAuthUsers.email,
        createdAt: orders.createdAt,
      })
      .from(orders)
      .leftJoin(neonAuthUsers, eq(orders.userId, neonAuthUsers.id))
      .where(whereClause)
      .orderBy(desc(orders.createdAt))
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE),
  ]);

  return (
    <div>
      <PageHeader
        title="Comenzi"
        description="Monitorizează și gestionează comenzile clienților."
        action={<OrdersExportButton />}
      />

      <FiltersBar
        basePath="/admin/comenzi"
        searchPlaceholder="Caută după nr. comandă, nume sau email..."
        selects={[
          {
            key: "status",
            label: "Toate stările",
            options: orderStatusEnum.enumValues.map((s) => ({
              value: s,
              label: STATUS_META[s]?.label ?? s,
            })),
          },
        ]}
      />

      <Card className="p-0!">
        {/* Desktop */}
        <div className="hidden overflow-x-auto md:block">
          <table className="min-w-full divide-y divide-black/5 text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-[0.18em] text-[var(--color-text-muted)]">
                <th className="px-5 py-3 font-semibold">Nr. comandă</th>
                <th className="px-5 py-3 font-semibold">Client</th>
                <th className="px-5 py-3 font-semibold">Total</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Data</th>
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
                    Nicio comandă găsită.
                  </td>
                </tr>
              )}
              {rows.map((o) => {
                const meta = STATUS_META[o.status] ?? STATUS_META.pending;
                const customer = o.userName ?? o.shippingName;
                const email = o.userEmail ?? o.guestEmail ?? "—";
                return (
                  <tr key={o.id} className="hover:bg-[var(--color-surface)]/60">
                    <td className="px-5 py-3 font-semibold">{o.orderNumber}</td>
                    <td className="px-5 py-3">
                      <p className="font-semibold">{customer}</p>
                      <p className="text-xs text-[var(--color-text-muted)]">
                        {email}
                      </p>
                    </td>
                    <td className="px-5 py-3 font-semibold">
                      {Number(o.total).toFixed(2)} {o.currency}
                    </td>
                    <td className="px-5 py-3">
                      <Badge tone={meta.tone}>{meta.label}</Badge>
                    </td>
                    <td className="px-5 py-3 text-[var(--color-text-muted)]">
                      {new Date(o.createdAt).toLocaleDateString("ro-RO")}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Link
                        href={`/admin/comenzi/${o.id}`}
                        className="text-sm font-semibold text-[var(--color-primary-light)] hover:underline"
                      >
                        Deschide
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile cards */}
        <div className="divide-y divide-black/5 md:hidden">
          {rows.length === 0 && (
            <p className="px-5 py-8 text-center text-sm text-[var(--color-text-muted)]">
              Nicio comandă găsită.
            </p>
          )}
          {rows.map((o) => {
            const meta = STATUS_META[o.status] ?? STATUS_META.pending;
            const customer = o.userName ?? o.shippingName;
            const email = o.userEmail ?? o.guestEmail ?? "—";
            return (
              <Link
                key={o.id}
                href={`/admin/comenzi/${o.id}`}
                className="flex items-start justify-between gap-3 px-4 py-4"
              >
                <div className="min-w-0">
                  <p className="font-semibold">{o.orderNumber}</p>
                  <p className="truncate text-sm text-[var(--color-text-muted)]">
                    {customer} · {email}
                  </p>
                  <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                    {new Date(o.createdAt).toLocaleDateString("ro-RO")}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <span className="font-semibold">
                    {Number(o.total).toFixed(2)} {o.currency}
                  </span>
                  <Badge tone={meta.tone}>{meta.label}</Badge>
                </div>
              </Link>
            );
          })}
        </div>

        <Pagination
          basePath="/admin/comenzi"
          page={page}
          pageSize={PAGE_SIZE}
          total={total}
          searchParams={{ q: sp.q, status: sp.status }}
        />
      </Card>
    </div>
  );
}
