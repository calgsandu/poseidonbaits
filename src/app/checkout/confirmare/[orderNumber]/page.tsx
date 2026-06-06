import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, Mail, MapPin, Phone } from "lucide-react";
import { and, eq, or } from "drizzle-orm";
import { getCurrentUserWithProfile } from "@/lib/auth/helpers";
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

  return (
    <div className="bg-[var(--color-surface)] text-[var(--color-primary)]">
      <div className="mx-auto max-w-4xl px-4 py-12 lg:px-6 lg:py-16">
        <div className="rounded-2xl bg-white p-8 shadow-sm ring-1 ring-black/5 sm:p-10">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--color-neon)] text-[var(--color-primary)]">
              <Check className="h-8 w-8" strokeWidth={3} />
            </div>
            <h1 className="font-display mt-5 text-3xl uppercase leading-tight tracking-wide sm:text-4xl">
              Comandă plasată cu succes
            </h1>
            <p className="mt-2 text-sm text-[var(--color-text-muted)]">
              Îți mulțumim! Te contactăm în scurt timp pentru confirmare.
            </p>
            <div className="mt-4 rounded-full bg-[var(--color-surface)] px-5 py-2 text-sm font-semibold tracking-wider text-[var(--color-primary)]">
              Număr comandă: <span className="font-display text-base">{order.orderNumber}</span>
            </div>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            <div className="rounded-xl bg-[var(--color-surface)] p-5">
              <h2 className="text-xs font-bold uppercase tracking-widest text-[var(--color-text-muted)]">
                Livrare către
              </h2>
              <p className="mt-3 font-semibold">{order.shippingName}</p>
              <p className="mt-2 flex items-start gap-2 text-sm text-[var(--color-text-muted)]">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  {order.shippingStreet}
                  <br />
                  {order.shippingCity}
                  {order.shippingRegion && `, ${order.shippingRegion}`}
                  {order.shippingPostalCode && `, ${order.shippingPostalCode}`}
                  <br />
                  {order.shippingCountry}
                </span>
              </p>
              <p className="mt-2 flex items-center gap-2 text-sm text-[var(--color-text-muted)]">
                <Phone className="h-4 w-4" /> {order.shippingPhone}
              </p>
              {order.guestEmail && (
                <p className="mt-1 flex items-center gap-2 text-sm text-[var(--color-text-muted)]">
                  <Mail className="h-4 w-4" /> {order.guestEmail}
                </p>
              )}
            </div>

            <div className="rounded-xl bg-[var(--color-surface)] p-5">
              <h2 className="text-xs font-bold uppercase tracking-widest text-[var(--color-text-muted)]">
                Status comandă
              </h2>
              <p className="mt-3 inline-flex rounded-full bg-[var(--color-primary)] px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
                În așteptare
              </p>
              <p className="mt-3 text-sm text-[var(--color-text-muted)]">
                Te vom contacta telefonic pentru confirmare și livrare.
              </p>
              {order.notes && (
                <p className="mt-3 text-sm">
                  <span className="font-semibold">Notă:</span> {order.notes}
                </p>
              )}
            </div>
          </div>

          <div className="mt-8">
            <h2 className="font-display text-lg uppercase tracking-wide">
              Produse
            </h2>
            <ul className="mt-4 flex flex-col divide-y divide-black/10">
              {items.map((item) => {
                const label = (item.variantInfo as { label?: string } | null)?.label;
                return (
                  <li key={item.id} className="flex items-center justify-between gap-4 py-3">
                    <div className="min-w-0">
                      <p className="font-semibold">{item.productName}</p>
                      {label && (
                        <p className="text-xs text-[var(--color-text-muted)]">{label}</p>
                      )}
                      <p className="text-xs text-[var(--color-text-muted)]">
                        {item.quantity} × {Number(item.unitPrice)} lei
                      </p>
                    </div>
                    <p className="font-display text-lg">
                      {Number(item.totalPrice)} lei
                    </p>
                  </li>
                );
              })}
            </ul>

            <dl className="mt-6 space-y-2 border-t border-black/10 pt-5 text-sm">
              <div className="flex justify-between">
                <dt className="text-[var(--color-text-muted)]">Subtotal</dt>
                <dd className="font-semibold">{Number(order.subtotal)} lei</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--color-text-muted)]">Livrare</dt>
                <dd className="font-semibold">
                  {Number(order.shippingCost) === 0
                    ? "Gratuită"
                    : `${Number(order.shippingCost)} lei`}
                </dd>
              </div>
              <div className="flex items-baseline justify-between border-t border-black/10 pt-3">
                <dt className="font-display text-base uppercase tracking-wide">Total</dt>
                <dd className="font-display text-2xl">
                  {Number(order.total)} {order.currency}
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/magazin"
              className="flex h-11 items-center justify-center rounded-full bg-[var(--color-primary)] px-6 text-sm font-bold uppercase tracking-wider text-white! transition hover:bg-[var(--color-primary-hover)]"
            >
              Continuă cumpărăturile
            </Link>
            <Link
              href="/"
              className="flex h-11 items-center justify-center rounded-full border border-black/10 bg-white px-6 text-sm font-bold uppercase tracking-wider text-[var(--color-primary)] transition hover:border-[var(--color-primary)]"
            >
              Acasă
            </Link>
          </div>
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
