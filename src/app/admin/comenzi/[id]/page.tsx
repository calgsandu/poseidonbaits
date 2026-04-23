import { asc, desc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import {
  neonAuthUsers,
  orderItems,
  orderStatusHistory,
  orders,
} from "@/lib/db/schema";
import { Badge, Card, PageHeader } from "@/components/admin/ui";
import { OrderStatusSelect } from "@/components/admin/order-status-select";

export const dynamic = "force-dynamic";

const STATUS_LABEL: Record<string, string> = {
  pending: "În așteptare",
  confirmed: "Confirmată",
  processing: "În procesare",
  shipped: "Expediată",
  delivered: "Livrată",
  cancelled: "Anulată",
  refunded: "Rambursată",
};

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [order] = await db
    .select({
      order: orders,
      userName: neonAuthUsers.name,
      userEmail: neonAuthUsers.email,
    })
    .from(orders)
    .leftJoin(neonAuthUsers, eq(orders.userId, neonAuthUsers.id))
    .where(eq(orders.id, id))
    .limit(1);
  if (!order) notFound();

  const o = order.order;

  const [items, history] = await Promise.all([
    db
      .select()
      .from(orderItems)
      .where(eq(orderItems.orderId, o.id))
      .orderBy(asc(orderItems.createdAt)),
    db
      .select()
      .from(orderStatusHistory)
      .where(eq(orderStatusHistory.orderId, o.id))
      .orderBy(desc(orderStatusHistory.createdAt)),
  ]);

  return (
    <div>
      <PageHeader
        title={`Comanda ${o.orderNumber}`}
        description={`Plasată pe ${new Date(o.createdAt).toLocaleString("ro-RO")}`}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <h2 className="font-display text-xl uppercase tracking-[0.05em]">
              Produse
            </h2>
            <div className="mt-4 space-y-3">
              {items.length === 0 && (
                <p className="text-sm text-[var(--color-text-muted)]">
                  Nicio linie de comandă.
                </p>
              )}
              {items.map((it) => (
                <div
                  key={it.id}
                  className="flex flex-col gap-2 rounded-xl border border-black/5 bg-[var(--color-surface)]/60 p-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="font-semibold">{it.productName}</p>
                    {it.variantInfo ? (
                      <p className="text-xs text-[var(--color-text-muted)]">
                        {Object.entries(
                          it.variantInfo as Record<string, unknown>,
                        )
                          .map(([k, v]) => `${k}: ${String(v)}`)
                          .join(" · ")}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <span className="text-sm text-[var(--color-text-muted)]">
                      {it.quantity} × {Number(it.unitPrice).toFixed(2)} lei
                    </span>
                    <span className="font-semibold">
                      {Number(it.totalPrice).toFixed(2)} lei
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <dl className="mt-6 space-y-2 border-t border-black/5 pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-[var(--color-text-muted)]">Subtotal</dt>
                <dd className="font-semibold">
                  {Number(o.subtotal).toFixed(2)} {o.currency}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--color-text-muted)]">Livrare</dt>
                <dd className="font-semibold">
                  {Number(o.shippingCost).toFixed(2)} {o.currency}
                </dd>
              </div>
              {Number(o.discountAmount) > 0 && (
                <div className="flex justify-between">
                  <dt className="text-[var(--color-text-muted)]">Discount</dt>
                  <dd className="font-semibold">
                    −{Number(o.discountAmount).toFixed(2)} {o.currency}
                  </dd>
                </div>
              )}
              <div className="flex justify-between text-base">
                <dt className="font-bold">Total</dt>
                <dd className="font-bold">
                  {Number(o.total).toFixed(2)} {o.currency}
                </dd>
              </div>
            </dl>
          </Card>

          <Card>
            <h2 className="font-display text-xl uppercase tracking-[0.05em]">
              Adresă livrare
            </h2>
            <div className="mt-3 space-y-1 text-sm">
              <p className="font-semibold">{o.shippingName}</p>
              <p className="text-[var(--color-text-muted)]">{o.shippingPhone}</p>
              <p>{o.shippingStreet}</p>
              <p>
                {o.shippingCity}
                {o.shippingRegion ? `, ${o.shippingRegion}` : ""}
                {o.shippingPostalCode ? ` ${o.shippingPostalCode}` : ""}
              </p>
              <p>{o.shippingCountry}</p>
            </div>
            {o.notes && (
              <div className="mt-4 rounded-xl bg-[var(--color-surface)]/60 p-3 text-sm">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary-light)]">
                  Notă client
                </p>
                <p className="mt-1">{o.notes}</p>
              </div>
            )}
          </Card>

          <Card>
            <h2 className="font-display text-xl uppercase tracking-[0.05em]">
              Istoric status
            </h2>
            <ol className="mt-4 space-y-3">
              {history.length === 0 && (
                <p className="text-sm text-[var(--color-text-muted)]">
                  Fără modificări încă.
                </p>
              )}
              {history.map((h) => (
                <li
                  key={h.id}
                  className="flex flex-col gap-1 rounded-xl border border-black/5 p-3 text-sm"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-semibold">
                      {STATUS_LABEL[h.oldStatus ?? ""] ?? h.oldStatus ?? "—"} →{" "}
                      {STATUS_LABEL[h.newStatus] ?? h.newStatus}
                    </span>
                    <span className="text-xs text-[var(--color-text-muted)]">
                      {new Date(h.createdAt).toLocaleString("ro-RO")}
                    </span>
                  </div>
                  {h.note && (
                    <p className="text-[var(--color-text-muted)]">{h.note}</p>
                  )}
                </li>
              ))}
            </ol>
          </Card>
        </div>

        <aside className="space-y-6">
          <Card>
            <h2 className="font-display text-xl uppercase tracking-[0.05em]">
              Client
            </h2>
            <div className="mt-3 space-y-1 text-sm">
              <p className="font-semibold">
                {order.userName ?? o.shippingName}
              </p>
              <p className="text-[var(--color-text-muted)]">
                {order.userEmail ?? o.guestEmail ?? "—"}
              </p>
              <p className="mt-2">
                <Badge tone={o.userId ? "info" : "default"}>
                  {o.userId ? "Cont înregistrat" : "Guest checkout"}
                </Badge>
              </p>
            </div>
          </Card>

          <Card>
            <h2 className="font-display text-xl uppercase tracking-[0.05em]">
              Actualizare
            </h2>
            <div className="mt-4">
              <OrderStatusSelect
                orderId={o.id}
                currentStatus={o.status}
                initialAdminNotes={o.adminNotes ?? ""}
              />
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}
