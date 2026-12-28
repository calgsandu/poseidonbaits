import { and, count, eq, ilike, or, type SQL } from "drizzle-orm";
import Link from "next/link";
import { FiltersBar } from "@/components/admin/filters-bar";
import { OrderRow } from "@/components/admin/order-row";
import { OrdersExportButton } from "@/components/admin/orders-export";
import { Pagination } from "@/components/admin/pagination";
import { PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth/helpers";
import { db } from "@/lib/db";
import { getAdminOrders } from "@/lib/db/admin-orders";
import { neonAuthUsers, orderStatusEnum, orders } from "@/lib/db/schema";
import { ORDER_STATUS, type OrderStatus } from "@/lib/order-status";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 15;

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
  const page = Math.max(1, Math.floor(Number(sp.page)) || 1);
  const status = orderStatusEnum.enumValues.find((s) => s === sp.status);

  const like = `%${sp.q}%`;
  const search: SQL | undefined = sp.q
    ? or(
        ilike(orders.orderNumber, like),
        ilike(orders.shippingName, like),
        ilike(orders.shippingPhone, like),
        ilike(orders.guestEmail, like),
        ilike(neonAuthUsers.email, like),
      )
    : undefined;

  const [byStatus, rows] = await Promise.all([
    db
      .select({ status: orders.status, n: count() })
      .from(orders)
      .leftJoin(neonAuthUsers, eq(orders.userId, neonAuthUsers.id))
      .where(search)
      .groupBy(orders.status),
    getAdminOrders({
      where: and(search, status && eq(orders.status, status)),
      limit: PAGE_SIZE,
      offset: (page - 1) * PAGE_SIZE,
    }),
  ]);
  const counts = new Map(byStatus.map((s) => [s.status, s.n]));
  const all = byStatus.reduce((sum, s) => sum + s.n, 0);

  const tabHref = (value?: OrderStatus) => {
    const params = new URLSearchParams();
    if (sp.q) params.set("q", sp.q);
    if (value) params.set("status", value);
    return `/admin/comenzi${params.size ? `?${params}` : ""}`;
  };
  // A status without orders stays out, unless it is the one being looked at.
  const tabs = orderStatusEnum.enumValues.filter((s) => counts.has(s) || s === status);

  return (
    <div>
      <PageHeader title="Comenzi" action={<OrdersExportButton />} />

      <nav aria-label="Starea comenzii" className="mb-4 flex flex-wrap gap-2">
        <Link href={tabHref()} aria-current={!status ? "page" : undefined} className="chip">
          Toate, {all}
        </Link>
        {tabs.map((s) => (
          <Link
            key={s}
            href={tabHref(s)}
            aria-current={s === status ? "page" : undefined}
            className="chip"
          >
            {ORDER_STATUS[s].label}, {counts.get(s) ?? 0}
          </Link>
        ))}
      </nav>
      <FiltersBar
        basePath="/admin/comenzi"
        searchPlaceholder="Nume, telefon, email sau număr de comandă"
      />

      <div className="overflow-hidden rounded-2xl bg-white">
        {rows.length === 0 ? (
          <p className="px-5 py-12 text-center text-[16px] text-[var(--color-text-muted)]">
            {sp.q || status ? "Nicio comandă nu se potrivește." : "Încă nu a comandat nimeni."}
          </p>
        ) : (
          <ul>
            {rows.map((order) => (
              <OrderRow key={order.id} order={order} />
            ))}
          </ul>
        )}
        <Pagination
          basePath="/admin/comenzi"
          page={page}
          pageSize={PAGE_SIZE}
          total={status ? (counts.get(status) ?? 0) : all}
          searchParams={{ q: sp.q, status }}
        />
      </div>
    </div>
  );
}
