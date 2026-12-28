import Link from "next/link";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { and, eq, or } from "drizzle-orm";
import {
  OrderTotals,
  OrderTrack,
  StatusBadge,
} from "@/components/shop/order-parts";
import { getCurrentUserWithProfile } from "@/lib/auth/helpers";
import { SITE } from "@/lib/constants";
import { formatPrice } from "@/lib/format";
import { db } from "@/lib/db";
import { orderItems, orders } from "@/lib/db/schema";
import { noIndexMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type PageProps = {
  params: Promise<{ orderNumber: string }>;
  searchParams: Promise<{ token?: string | string[] }>;
};

function getPublicToken(searchParams: { token?: string | string[] }) {
  const token = searchParams.token;
  return Array.isArray(token) ? token[0] : token;
}

async function getOrder(
  orderNumber: string,
  publicAccessToken: string | undefined,
  userId: string | null,
) {
  const whereClause =
    userId && publicAccessToken
      ? and(
          eq(orders.orderNumber, orderNumber),
          or(
            eq(orders.userId, userId),
            eq(orders.publicAccessToken, publicAccessToken),
          ),
        )
      : userId
        ? and(eq(orders.orderNumber, orderNumber), eq(orders.userId, userId))
        : publicAccessToken
          ? and(
              eq(orders.orderNumber, orderNumber),
              eq(orders.publicAccessToken, publicAccessToken),
            )
          : null;

  if (!whereClause) return null;

  const [order] = await db
    .select()
    .from(orders)
    .where(whereClause)
    .limit(1);
  if (!order) return null;

  const items = await db
    .select({
      id: orderItems.id,
      productName: orderItems.productName,
      variantInfo: orderItems.variantInfo,
      quantity: orderItems.quantity,
      unitPrice: orderItems.unitPrice,
      totalPrice: orderItems.totalPrice,
    })
    .from(orderItems)
    .where(eq(orderItems.orderId, order.id));

  return { order, items };
}

export default async function OrderConfirmationPage({
  params,
  searchParams,
}: PageProps) {
  const { orderNumber } = await params;
  const sp = await searchParams;
  const publicAccessToken = getPublicToken(sp);
  const currentUser = await getCurrentUserWithProfile();
  const data = await getOrder(
    orderNumber,
    publicAccessToken,
    currentUser?.session.user.id ?? null,
  );
  if (!data) notFound();
  const { order, items } = data;

  const isOpen = order.status === "pending";

  return (
    <div className="pb-16 lg:pb-20">
      <header className="mx-auto max-w-4xl px-4 pt-10 lg:px-6 lg:pt-16">
        {isOpen && (
          <span
            aria-hidden
            className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--color-neon)]"
          >
            <Check className="h-8 w-8" strokeWidth={3} />
          </span>
        )}
        <h1 className="page-title">
          {isOpen ? "Comanda a fost trimisă" : `Comanda ${order.orderNumber}`}
        </h1>
        {isOpen && (
          <p className="mt-3 max-w-xl text-[15px] sm:text-[17px] leading-relaxed">
            Mulțumim, {order.shippingName}. Te sunăm la {order.shippingPhone} ca să
            confirmăm, apoi o pregătim. Numărul comenzii:{" "}
            <strong className="whitespace-nowrap">{order.orderNumber}</strong>.
          </p>
        )}
      </header>

      <div className="mx-auto max-w-4xl px-4 pt-6 lg:px-6 lg:pt-8">
        {order.status === "cancelled" || order.status === "refunded" ? (
          <StatusBadge status={order.status} />
        ) : (
          <OrderTrack status={order.status} />
        )}

        <div className="mt-10 grid gap-10 md:grid-cols-[minmax(0,1.4fr)_1fr] lg:mt-14 lg:gap-14">
          <section>
            <h2 className="section-title mb-3">Ce ai comandat</h2>
            <ul className="divide-y divide-[var(--color-primary)]/12 border-t border-[var(--color-primary)]/12">
              {items.map((item) => {
                const label = (item.variantInfo as { label?: string } | null)?.label;
                return (
                  <li key={item.id} className="flex items-baseline justify-between gap-4 py-3.5">
                    <div>
                      <p className="font-bold">{item.productName}</p>
                      <p className="text-[15px] text-[var(--color-text-muted)]">
                        {item.quantity} × {formatPrice(Number(item.unitPrice))} lei
                        {label && `, ${label}`}
                      </p>
                    </div>
                    <p className="shrink-0 font-bold">
                      {formatPrice(Number(item.totalPrice))} lei
                    </p>
                  </li>
                );
              })}
            </ul>
            <div className="border-t border-[var(--color-primary)]/12 pt-4">
              <OrderTotals
                subtotal={Number(order.subtotal)}
                shippingCost={Number(order.shippingCost)}
                total={Number(order.total)}
              />
            </div>
          </section>

          <section>
            <h2 className="section-title mb-3">Unde o trimitem</h2>
            <address className="text-[15px] sm:text-[17px] not-italic leading-relaxed">
              <strong>{order.shippingName}</strong>
              <br />
              {order.shippingStreet}
              <br />
              {[order.shippingCity, order.shippingRegion, order.shippingPostalCode]
                .filter(Boolean)
                .join(", ")}
              <br />
              {order.shippingPhone}
            </address>
            {order.notes && (
              <p className="mt-4 text-[16px]">
                <span className="font-bold">Mesajul tău:</span> {order.notes}
              </p>
            )}
            <p className="mt-6 text-[16px]">
              Ai greșit ceva? Sună-ne:{" "}
              <a href={SITE.phoneHref} className="whitespace-nowrap font-bold">
                {SITE.phone}
              </a>
            </p>
            <Link href="/magazin" className="btn btn-line mt-5">
              Înapoi în magazin
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}

export async function generateMetadata({ params }: PageProps) {
  const { orderNumber } = await params;
  return {
    title: `Comanda ${orderNumber}`,
    ...noIndexMetadata,
  };
}
