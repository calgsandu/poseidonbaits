import { requireAdmin } from "@/lib/auth/helpers";
import Link from "next/link";
import { and, count, desc, eq, sql as dsql, sum } from "drizzle-orm";
import {
  Package,
  ShoppingBag,
  FileText,
  TrendingUp,
  ArrowRight,
  Clock,
} from "lucide-react";
import { db } from "@/lib/db";
import {
  blogPosts,
  categories,
  orderItems,
  orders,
  products,
} from "@/lib/db/schema";
import { Badge, Card, PageHeader } from "@/components/admin/ui";
import { SalesChart } from "@/components/admin/sales-chart";

export const dynamic = "force-dynamic";

const DAYS = 14;
const TZ = "Europe/Chisinau";

function addDaysISO(iso: string, delta: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + delta);
  return dt.toISOString().slice(0, 10);
}

function localTodayISO(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date());
}

type DashboardData = {
  products: number;
  categories: number;
  orders: number;
  pendingOrders: number;
  blogPosts: number;
  revenueLastPeriod: number;
  ordersLastPeriod: number;
  sales: { date: string; total: number }[];
  recentOrders: {
    id: string;
    orderNumber: string;
    customer: string;
    total: number;
    status: string;
    createdAt: Date;
  }[];
  topProducts: {
    productId: string | null;
    name: string;
    units: number;
    revenue: number;
  }[];
};

const EMPTY: DashboardData = {
  products: 0,
  categories: 0,
  orders: 0,
  pendingOrders: 0,
  blogPosts: 0,
  revenueLastPeriod: 0,
  ordersLastPeriod: 0,
  sales: [],
  recentOrders: [],
  topProducts: [],
};

async function getDashboard(): Promise<DashboardData> {
  const today = localTodayISO();
  const startDate = addDaysISO(today, -(DAYS - 1));
  // Upper bound: end of today in local tz (exclusive next day)
  const endExclusive = addDaysISO(today, 1);

  const paidStatus = dsql`${orders.status} in ('confirmed','processing','shipped','delivered')`;
  // Compute timezone-aware boundaries as timestamptz values on the DB side.
  // (e.g. 2026-04-10 00:00 local Moldova → corresponding UTC instant)
  const sinceTs = dsql`(${startDate}::timestamp AT TIME ZONE 'Europe/Chisinau')`;
  const untilTs = dsql`(${endExclusive}::timestamp AT TIME ZONE 'Europe/Chisinau')`;
  const inPeriod = dsql`${orders.createdAt} >= ${sinceTs} AND ${orders.createdAt} < ${untilTs}`;

  const safe = async <T,>(p: Promise<T>, fallback: T): Promise<T> => {
    try {
      return await p;
    } catch {
      return fallback;
    }
  };

  const [
    pRow,
    cRow,
    oRow,
    pendRow,
    bRow,
    periodAgg,
    dailyRows,
    recentRows,
    topRows,
  ] = await Promise.all([
    safe(db.select({ n: count() }).from(products), [{ n: 0 }] as { n: number }[]),
    safe(db.select({ n: count() }).from(categories), [{ n: 0 }] as { n: number }[]),
    safe(db.select({ n: count() }).from(orders), [{ n: 0 }] as { n: number }[]),
    safe(
      db.select({ n: count() }).from(orders).where(eq(orders.status, "pending")),
      [{ n: 0 }] as { n: number }[],
    ),
    safe(db.select({ n: count() }).from(blogPosts), [{ n: 0 }] as { n: number }[]),
    safe(
      db
        .select({ revenue: sum(orders.total), n: count() })
        .from(orders)
        .where(and(paidStatus, inPeriod)),
      [{ revenue: "0", n: 0 }] as { revenue: string | null; n: number }[],
    ),
    safe(
      db
        .select({
          day: dsql<string>`to_char(${orders.createdAt} AT TIME ZONE 'Europe/Chisinau', 'YYYY-MM-DD')`,
          total: sum(orders.total),
        })
        .from(orders)
        .where(and(paidStatus, inPeriod))
        .groupBy(
          dsql`to_char(${orders.createdAt} AT TIME ZONE 'Europe/Chisinau', 'YYYY-MM-DD')`,
        ),
      [] as { day: string; total: string | null }[],
    ),
    safe(
      db
        .select({
          id: orders.id,
          orderNumber: orders.orderNumber,
          customer: orders.shippingName,
          total: orders.total,
          status: orders.status,
          createdAt: orders.createdAt,
        })
        .from(orders)
        .orderBy(desc(orders.createdAt))
        .limit(5),
      [] as {
        id: string;
        orderNumber: string;
        customer: string;
        total: string;
        status: string;
        createdAt: Date;
      }[],
    ),
    safe(
      db
        .select({
          productId: orderItems.productId,
          name: orderItems.productName,
          units: dsql<string>`sum(${orderItems.quantity})`,
          revenue: sum(orderItems.totalPrice),
        })
        .from(orderItems)
        .innerJoin(orders, eq(orders.id, orderItems.orderId))
        .where(and(paidStatus, inPeriod))
        .groupBy(orderItems.productId, orderItems.productName)
        .orderBy(dsql`sum(${orderItems.quantity}) desc`)
        .limit(5),
      [] as {
        productId: string | null;
        name: string;
        units: string;
        revenue: string | null;
      }[],
    ),
  ]);

  const p = pRow[0];
  const c = cRow[0];
  const o = oRow[0];
  const pendingOrdersRow = pendRow[0];
  const b = bRow[0];
  const agg = periodAgg[0];

  const salesMap = new Map<string, number>();
  for (const r of dailyRows) salesMap.set(r.day, Number(r.total ?? 0));

  const sales: { date: string; total: number }[] = [];
  for (let i = 0; i < DAYS; i++) {
    const iso = addDaysISO(startDate, i);
    sales.push({ date: iso, total: salesMap.get(iso) ?? 0 });
  }

  return {
    products: p?.n ?? 0,
    categories: c?.n ?? 0,
    orders: o?.n ?? 0,
    pendingOrders: pendingOrdersRow?.n ?? 0,
    blogPosts: b?.n ?? 0,
    revenueLastPeriod: Number(agg?.revenue ?? 0),
    ordersLastPeriod: Number(agg?.n ?? 0),
    sales,
    recentOrders: recentRows.map((r) => ({
      id: r.id,
      orderNumber: r.orderNumber,
      customer: r.customer,
      total: Number(r.total),
      status: r.status,
      createdAt: r.createdAt,
    })),
    topProducts: topRows.map((r) => ({
      productId: r.productId,
      name: r.name,
      units: Number(r.units ?? 0),
      revenue: Number(r.revenue ?? 0),
    })),
  };
}

const STATUS_TONE: Record<
  string,
  "default" | "success" | "warning" | "danger" | "info"
> = {
  pending: "warning",
  confirmed: "info",
  processing: "info",
  shipped: "info",
  delivered: "success",
  cancelled: "danger",
  refunded: "danger",
};

const STATUS_LABEL: Record<string, string> = {
  pending: "În așteptare",
  confirmed: "Confirmată",
  processing: "Procesare",
  shipped: "Expediată",
  delivered: "Livrată",
  cancelled: "Anulată",
  refunded: "Rambursată",
};

export default async function AdminDashboardPage() {
  await requireAdmin();
  let stats: DashboardData;
  try {
    stats = await getDashboard();
  } catch {
    stats = EMPTY;
  }

  const cards = [
    {
      label: "Venit 14 zile",
      value: `${stats.revenueLastPeriod.toLocaleString("ro-RO")} lei`,
      icon: TrendingUp,
      hint: `${stats.ordersLastPeriod} comenzi plasate`,
      accent: true,
    },
    {
      label: "Comenzi",
      value: stats.orders.toString(),
      icon: ShoppingBag,
      hint: `${stats.pendingOrders} în așteptare`,
    },
    {
      label: "Produse",
      value: stats.products.toString(),
      icon: Package,
      hint: `${stats.categories} categorii`,
    },
    {
      label: "Conținut",
      value: stats.blogPosts.toString(),
      icon: FileText,
      hint: "Articole blog",
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Vedere de ansamblu asupra magazinului."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, hint, accent }) => (
          <Card
            key={label}
            className={
              accent
                ? "relative overflow-hidden !border-transparent bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-primary-light)] !text-white"
                : ""
            }
          >
            <div className="flex items-start justify-between">
              <div>
                <p
                  className={`text-[10px] font-semibold uppercase tracking-[0.24em] ${
                    accent ? "text-white/70" : "text-[var(--color-primary-light)]"
                  }`}
                >
                  {label}
                </p>
                <p
                  className={`mt-2 font-display text-3xl ${
                    accent ? "text-white" : "text-[var(--color-primary)]"
                  }`}
                >
                  {value}
                </p>
                <p
                  className={`mt-1 text-xs ${
                    accent ? "text-white/70" : "text-[var(--color-text-muted)]"
                  }`}
                >
                  {hint}
                </p>
              </div>
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                  accent
                    ? "bg-white/15 text-white"
                    : "bg-[var(--color-surface)] text-[var(--color-primary)]"
                }`}
              >
                <Icon className="h-5 w-5" />
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <SalesChart data={stats.sales} />
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--color-primary-light)]">
              Top produse
            </p>
            <Link
              href="/admin/produse"
              className="text-xs font-semibold text-[var(--color-text-muted)] hover:text-[var(--color-primary)]"
            >
              Toate →
            </Link>
          </div>
          <ul className="mt-3 space-y-3">
            {stats.topProducts.length === 0 ? (
              <li className="py-6 text-center text-xs text-[var(--color-text-muted)]">
                Nicio vânzare în ultimele {DAYS} zile.
              </li>
            ) : (
              stats.topProducts.map((t, i) => (
                <li
                  key={`${t.productId ?? "x"}-${i}`}
                  className="flex items-center gap-3"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--color-surface)] text-xs font-bold text-[var(--color-primary)]">
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[var(--color-primary)]">
                      {t.name}
                    </p>
                    <p className="text-xs text-[var(--color-text-muted)]">
                      {t.units} buc · {t.revenue.toLocaleString("ro-RO")} lei
                    </p>
                  </div>
                </li>
              ))
            )}
          </ul>
        </Card>
      </div>

      <Card>
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-[var(--color-primary-light)]" />
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--color-primary-light)]">
              Comenzi recente
            </p>
          </div>
          <Link
            href="/admin/comenzi"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-text-muted)] hover:text-[var(--color-primary)]"
          >
            Vezi toate <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
        {stats.recentOrders.length === 0 ? (
          <p className="py-8 text-center text-sm text-[var(--color-text-muted)]">
            Nicio comandă plasată încă.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="text-left text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--color-text-muted)]">
                  <th className="pb-3 pr-4">Comandă</th>
                  <th className="pb-3 pr-4">Client</th>
                  <th className="pb-3 pr-4">Status</th>
                  <th className="pb-3 pr-4">Dată</th>
                  <th className="pb-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentOrders.map((o) => (
                  <tr
                    key={o.id}
                    className="border-t border-black/5 transition hover:bg-[var(--color-surface)]"
                  >
                    <td className="py-3 pr-4">
                      <Link
                        href={`/admin/comenzi/${o.id}`}
                        className="font-semibold text-[var(--color-primary)] hover:underline"
                      >
                        {o.orderNumber}
                      </Link>
                    </td>
                    <td className="py-3 pr-4 text-[var(--color-primary)]">
                      {o.customer}
                    </td>
                    <td className="py-3 pr-4">
                      <Badge tone={STATUS_TONE[o.status] ?? "default"}>
                        {STATUS_LABEL[o.status] ?? o.status}
                      </Badge>
                    </td>
                    <td className="py-3 pr-4 text-[var(--color-text-muted)]">
                      {new Date(o.createdAt).toLocaleDateString("ro-RO", {
                        day: "2-digit",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td className="py-3 text-right font-semibold text-[var(--color-primary)]">
                      {o.total.toLocaleString("ro-RO")} lei
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
