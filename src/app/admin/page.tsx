import { and, asc, count, desc, eq, inArray, lte, sql, sum } from "drizzle-orm";
import { CircleAlert } from "lucide-react";
import Link from "next/link";
import { OrderRow } from "@/components/admin/order-row";
import { SalesChart } from "@/components/admin/sales-chart";
import { Card, PageHeader } from "@/components/admin/ui";
import { Wave } from "@/components/ui/wave";
import { getAdminOrders } from "@/lib/db/admin-orders";
import { requireAdmin } from "@/lib/auth/helpers";
import { getUserDisplayName } from "@/lib/auth/user-display";
import { db } from "@/lib/db";
import { ATTENTION, LOW_STOCK } from "@/lib/db/product-attention";
import {
  orderItems,
  orders,
  productVariantOptions,
  productVariants,
  products,
  variantOptionValues,
} from "@/lib/db/schema";
import { formatPrice } from "@/lib/format";
import { NEXT_STEP, ORDER_FLOW } from "@/lib/order-status";

export const dynamic = "force-dynamic";

const DAYS = 14;
const TZ = "Europe/Chisinau";

const todayISO = () => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date());

function addDays(iso: string, days: number): string {
  const date = new Date(`${iso}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function greeting(): string {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit" }).format(new Date()),
  );
  if (hour < 5) return "Noapte bună";
  if (hour < 11) return "Bună dimineața";
  return hour < 18 ? "Bună ziua" : "Bună seara";
}

async function getSales() {
  const start = addDays(todayISO(), 1 - DAYS);
  const sold = and(
    inArray(orders.status, ["confirmed", "processing", "shipped", "delivered"]),
    sql`${orders.createdAt} >= (${start}::timestamp at time zone 'Europe/Chisinau')`,
  );
  const day = sql<string>`to_char(${orders.createdAt} at time zone 'Europe/Chisinau', 'YYYY-MM-DD')`;

  const [daily, top] = await Promise.all([
    db.select({ day, total: sum(orders.total) }).from(orders).where(sold).groupBy(day),
    db
      .select({
        name: orderItems.productName,
        units: sql<number>`sum(${orderItems.quantity})::int`,
      })
      .from(orderItems)
      .innerJoin(orders, eq(orders.id, orderItems.orderId))
      .where(sold)
      .groupBy(orderItems.productName)
      .orderBy(desc(sql`sum(${orderItems.quantity})`))
      .limit(5),
  ]);

  const totals = new Map(daily.map((d) => [d.day, Number(d.total)]));
  const days = Array.from({ length: DAYS }, (_, i) => {
    const date = addDays(start, i);
    return { date, total: totals.get(date) ?? 0 };
  });
  return { days, top, total: days.reduce((all, d) => all + d.total, 0) };
}

/** Variants on sale that are out or nearly out, the emptiest first. */
function getRunningOut() {
  return db
    .select({
      id: productVariants.id,
      productId: products.id,
      name: products.name,
      stock: productVariants.stock,
      options: sql<string | null>`string_agg(${variantOptionValues.value}, ', ' order by ${productVariantOptions.id})`,
    })
    .from(productVariants)
    .innerJoin(products, eq(products.id, productVariants.productId))
    .leftJoin(productVariantOptions, eq(productVariantOptions.variantId, productVariants.id))
    .leftJoin(
      variantOptionValues,
      eq(variantOptionValues.id, productVariantOptions.optionValueId),
    )
    .where(
      and(
        eq(products.isActive, true),
        eq(productVariants.isActive, true),
        lte(productVariants.stock, LOW_STOCK),
      ),
    )
    .groupBy(productVariants.id, products.id)
    .orderBy(asc(productVariants.stock), asc(products.name))
    .limit(8);
}

const countProducts = (key: keyof typeof ATTENTION) =>
  db.select({ n: count() }).from(products).where(ATTENTION[key]);

export default async function AdminTodayPage() {
  const { session } = await requireAdmin();
  const [byStatus, toConfirm, sales, runningOut, [noPrice], [noPhoto]] = await Promise.all([
    db.select({ status: orders.status, n: count() }).from(orders).groupBy(orders.status),
    getAdminOrders({ where: eq(orders.status, "pending"), limit: 5 }),
    getSales(),
    getRunningOut(),
    countProducts("fara-pret"),
    countProducts("fara-poza"),
  ]);
  const counts = new Map(byStatus.map((s) => [s.status, s.n]));
  const [firstName] = getUserDisplayName(session.user.name, "șefu").split(" ");
  const unfinished = [
    { n: noPrice.n, text: "fără preț", status: "fara-pret" },
    { n: noPhoto.n, text: "fără poză", status: "fara-poza" },
  ].filter((u) => u.n > 0);

  return (
    <div className="grid gap-10">
      <div>
        <PageHeader title={`${greeting()}, ${firstName}`} />

        <ul className="on-water relative grid grid-cols-2 overflow-hidden rounded-b-2xl bg-gradient-to-b from-[var(--water-top)] to-[var(--water-bed)] pt-6 text-white sm:grid-cols-4">
          <Wave
            slow
            className="absolute inset-x-0 -top-px h-5 rotate-180 text-[var(--color-surface)]"
          />
          {ORDER_FLOW.map((status) => {
            const n = counts.get(status) ?? 0;
            const step = NEXT_STEP[status];
            return (
              step && (
                <li key={status}>
                  <Link
                    href={`/admin/comenzi?status=${status}`}
                    className="block px-5 pb-6 pt-5 hover:bg-white/10 sm:px-6"
                  >
                    <span
                      className={`font-display block text-7xl leading-none ${
                        n === 0
                          ? "text-white/45"
                          : status === "pending"
                            ? "text-[var(--color-neon)]"
                            : ""
                      }`}
                    >
                      {n}
                    </span>
                    <span className="mt-1 block text-[16px]">{step.waiting}</span>
                  </Link>
                </li>
              )
            );
          })}
        </ul>
      </div>

      {toConfirm.length > 0 && (
        <section>
          <h2 className="font-display mb-4 text-4xl uppercase leading-none">
            Așteaptă să fie confirmate
          </h2>
          <ul className="overflow-hidden rounded-2xl bg-white">
            {toConfirm.map((order) => (
              <OrderRow key={order.id} order={order} />
            ))}
          </ul>
        </section>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card>
          <h2 className="text-[16px]">Vândut în ultimele {DAYS} zile</h2>
          <p className="font-display mb-6 text-6xl leading-none">
            {formatPrice(sales.total)} lei
          </p>
          {sales.total > 0 ? (
            <SalesChart data={sales.days} />
          ) : (
            <p className="text-[16px] text-[var(--color-text-muted)]">
              Aici intră comenzile confirmate. În perioada asta nu e niciuna.
            </p>
          )}
          {sales.top.length > 0 && (
            <>
              <h3 className="font-display mb-2 mt-6 text-2xl uppercase">Cele mai cerute</h3>
              <ol className="text-[16px]">
                {sales.top.map((p) => (
                  <li
                    key={p.name}
                    className="flex justify-between gap-4 border-t border-[#dfe8ee] py-2"
                  >
                    {p.name}
                    <b className="shrink-0">{p.units} buc.</b>
                  </li>
                ))}
              </ol>
            </>
          )}
        </Card>

        <Card>
          <h2 className="font-display mb-3 text-3xl uppercase leading-none">Se termină</h2>
          {runningOut.length === 0 ? (
            <p className="text-[16px] text-[var(--color-text-muted)]">
              Toate variantele au mai mult de {LOW_STOCK} bucăți.
            </p>
          ) : (
            <ul className="text-[16px]">
              {runningOut.map((v) => (
                <li key={v.id} className="border-t border-[#dfe8ee]">
                  <Link
                    href={`/admin/produse/${v.productId}`}
                    className="flex min-h-14 items-center justify-between gap-4 py-2 hover:underline"
                  >
                    <span className="min-w-0 leading-snug">
                      <span className="block font-semibold">{v.name}</span>
                      <span className="block text-[15px] text-[var(--color-text-muted)]">
                        {v.options}
                      </span>
                    </span>
                    <b className={`shrink-0 ${v.stock === 0 ? "text-rose-700" : ""}`}>
                      {v.stock === 0 ? "epuizat" : `${v.stock} buc.`}
                    </b>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {unfinished.map((u) => (
            <Link
              key={u.status}
              href={`/admin/produse?status=${u.status}`}
              className="mt-3 flex min-h-12 items-center gap-2.5 rounded-[10px] bg-amber-100 px-4 text-[16px] font-semibold text-amber-950 hover:underline"
            >
              <CircleAlert aria-hidden className="h-5 w-5 shrink-0" />
              {u.n} {u.n === 1 ? "produs" : "produse"} pe site {u.text}
            </Link>
          ))}
        </Card>
      </div>
    </div>
  );
}
