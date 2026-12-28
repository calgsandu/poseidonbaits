import type { orders } from "@/lib/db/schema";

export type OrderStatus = (typeof orders.$inferSelect)["status"];

/** The one place with the names and colours of the order statuses. */
export const ORDER_STATUS: Record<OrderStatus, { label: string; badge: string }> = {
  pending: { label: "În așteptare", badge: "bg-amber-100 text-amber-900" },
  confirmed: { label: "Confirmată", badge: "bg-sky-100 text-sky-900" },
  processing: { label: "În procesare", badge: "bg-indigo-100 text-indigo-900" },
  shipped: { label: "Expediată", badge: "bg-cyan-100 text-cyan-900" },
  delivered: { label: "Livrată", badge: "bg-emerald-100 text-emerald-900" },
  cancelled: { label: "Anulată", badge: "bg-slate-200 text-slate-800" },
  refunded: { label: "Rambursată", badge: "bg-rose-100 text-rose-900" },
};

/** The way of a normal order, in order. */
export const ORDER_FLOW = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
] as const satisfies readonly OrderStatus[];

/** What the shop does next with an order, and the words for it in admin. */
export const NEXT_STEP: Partial<
  Record<OrderStatus, { to: OrderStatus; action: string; waiting: string }>
> = {
  pending: { to: "confirmed", action: "Confirmă", waiting: "de confirmat" },
  confirmed: { to: "processing", action: "Începe pregătirea", waiting: "de pregătit" },
  processing: { to: "shipped", action: "Am trimis-o", waiting: "de trimis" },
  shipped: { to: "delivered", action: "A ajuns", waiting: "pe drum" },
};
