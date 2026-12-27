import { and, asc, desc, eq } from "drizzle-orm";
import { Phone } from "lucide-react";
import { notFound } from "next/navigation";
import { z } from "zod";
import { OrderNextStep } from "@/components/admin/order-next-step";
import { OrderStatusForm } from "@/components/admin/order-status-form";
import { Card } from "@/components/admin/ui";
import {
  OrderTotals,
  OrderTrack,
  ProductThumb,
  StatusBadge,
} from "@/components/shop/order-parts";
import { requireAdmin } from "@/lib/auth/helpers";
import { db } from "@/lib/db";
import {
  neonAuthUsers,
  orderItems,
  orderStatusHistory,
  orders,
  productImages,
} from "@/lib/db/schema";
import { formatDateTime, formatPrice } from "@/lib/format";
import { ORDER_STATUS, type OrderStatus } from "@/lib/order-status";
import { formatVariantInfo } from "@/lib/variant-info";

export const dynamic = "force-dynamic";

const statusName = (status: string) => ORDER_STATUS[status as OrderStatus]?.label ?? status;

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();

  const [row] = await db
    .select({ order: orders, userEmail: neonAuthUsers.email })
    .from(orders)
    .leftJoin(neonAuthUsers, eq(orders.userId, neonAuthUsers.id))
    .where(eq(orders.id, id))
    .limit(1);
  if (!row) notFound();
  const o = row.order;
  const email = row.userEmail ?? o.guestEmail;

  const [items, history] = await Promise.all([
    db
      .selectDistinctOn([orderItems.id], { item: orderItems, imageUrl: productImages.url })
      .from(orderItems)
      .leftJoin(
        productImages,
        and(
          eq(productImages.productId, orderItems.productId),
          eq(productImages.isPrimary, true),
        ),
      )
      .where(eq(orderItems.orderId, o.id))
      .orderBy(orderItems.id, asc(productImages.sortOrder)),
    db
      .select()
      .from(orderStatusHistory)
      .where(eq(orderStatusHistory.orderId, o.id))
      .orderBy(desc(orderStatusHistory.createdAt)),
  ]);

  const heading = "font-display mb-4 text-3xl uppercase leading-none";

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div>
          <h1 className="font-display text-[2.75rem] uppercase leading-none lg:text-6xl">
            {o.shippingName}
          </h1>
          <p className="mt-2 text-[16px] text-[var(--color-text-muted)]">
            {o.orderNumber}, {formatDateTime(o.createdAt)}
          </p>
        </div>
        <a href={`tel:${o.shippingPhone.replace(/[^+\d]/g, "")}`} className="btn btn-line bg-white">
          <Phone aria-hidden className="h-5 w-5" />
          {o.shippingPhone}
        </a>
      </div>

      <Card className="mb-6">
        <div className="mx-auto max-w-3xl">
          <OrderTrack status={o.status} />
          {o.status === "cancelled" || o.status === "refunded" ? (
            <StatusBadge status={o.status} />
          ) : null}
        </div>
        <div className="mt-6 text-center empty:hidden">
          <OrderNextStep
            key={o.status}
            orderId={o.id}
            status={o.status}
            className="btn btn-neon h-14 px-8 text-[17px]"
          />
        </div>
      </Card>

      <div className="grid items-start gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Card>
          <h2 className={heading}>De pus în colet</h2>
          <ul className="grid gap-4">
            {items.map(({ item, imageUrl }) => (
              <li key={item.id} className="flex items-center gap-4">
                <ProductThumb name={item.productName} imageUrl={imageUrl} />
                <div className="min-w-0 flex-1 leading-snug">
                  <p className="text-[17px] font-bold">
                    {item.quantity} × {item.productName}
                  </p>
                  {item.variantInfo ? (
                    <p className="text-[15px]">{formatVariantInfo(item.variantInfo)}</p>
                  ) : null}
                </div>
                <p className="shrink-0 font-semibold">
                  {formatPrice(Number(item.totalPrice))} lei
                </p>
              </li>
            ))}
          </ul>
          <div className="mt-6 border-t border-[#dfe8ee] pt-5">
            {Number(o.discountAmount) > 0 && (
              <p className="mb-2 flex justify-between text-[16px]">
                Reducere
                <span>-{formatPrice(Number(o.discountAmount))} lei</span>
              </p>
            )}
            <OrderTotals
              subtotal={Number(o.subtotal)}
              shippingCost={Number(o.shippingCost)}
              total={Number(o.total)}
            />
          </div>
        </Card>

        <div className="grid gap-6">
          {o.notes && (
            <div className="rounded-2xl bg-amber-100 p-5 text-amber-950 sm:p-6">
              <h2 className="text-[15px] font-bold">Clientul a scris</h2>
              <p className="mt-1 whitespace-pre-wrap break-words text-[17px]">{o.notes}</p>
            </div>
          )}
          <Card>
            <h2 className={heading}>Unde ajunge</h2>
            <address className="text-[17px] not-italic leading-relaxed">
              {o.shippingStreet}
              <br />
              {[o.shippingCity, o.shippingRegion].filter(Boolean).join(", ")}
              <br />
              {[o.shippingPostalCode, o.shippingCountry].filter(Boolean).join(" ")}
            </address>
            {email && (
              <p className="mt-3 break-all text-[16px]">
                <a href={`mailto:${email}`} className="underline underline-offset-4">
                  {email}
                </a>
              </p>
            )}
            <p className="mt-1 text-[15px] text-[var(--color-text-muted)]">
              {o.userId ? "Are cont pe site." : "A comandat fără cont."}
            </p>
          </Card>
        </div>
      </div>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Card>
          <h2 className={heading}>Schimbă altceva</h2>
          <OrderStatusForm
            key={o.updatedAt.getTime()}
            orderId={o.id}
            currentStatus={o.status}
            initialAdminNotes={o.adminNotes ?? ""}
          />
        </Card>
        <Card>
          <h2 className={heading}>Ce s-a întâmplat</h2>
          <ol className="grid gap-4 text-[16px]">
            {history.map((h) => (
              <li key={h.id} className="leading-snug">
                <span className="font-semibold">{statusName(h.newStatus)}</span>
                <span className="block text-[15px] text-[var(--color-text-muted)]">
                  {formatDateTime(h.createdAt)}
                </span>
                {h.note && <span className="mt-1 block break-words">{h.note}</span>}
              </li>
            ))}
            {!history.some((h) => !h.oldStatus) && (
              <li className="leading-snug">
                <span className="font-semibold">Comandă primită</span>
                <span className="block text-[15px] text-[var(--color-text-muted)]">
                  {formatDateTime(o.createdAt)}
                </span>
              </li>
            )}
          </ol>
        </Card>
      </div>
    </div>
  );
}
