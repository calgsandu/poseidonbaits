import Link from "next/link";
import { OrderNextStep } from "@/components/admin/order-next-step";
import { StatusBadge } from "@/components/shop/order-parts";
import type { AdminOrder } from "@/lib/db/admin-orders";
import { formatDateTime, formatPrice } from "@/lib/format";

/** One order in a list. The whole row opens it; the button moves it on. */
export function OrderRow({ order: o }: { order: AdminOrder }) {
  return (
    <li className="relative grid items-center gap-x-5 gap-y-3 border-t border-[var(--color-line)] px-5 py-4 first:border-t-0 hover:bg-[var(--color-surface)] sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_8.5rem_11rem]">
      <div className="min-w-0">
        <Link
          href={`/admin/comenzi/${o.id}`}
          className="text-[17px] font-bold after:absolute after:inset-0"
        >
          {o.customer}
        </Link>
        <p className="truncate text-[15px] text-[var(--color-text-muted)]">
          {o.city}, {o.phone}
        </p>
      </div>
      <p className="flex items-baseline justify-between gap-4 sm:block">
        <span className="font-display text-3xl leading-none">
          {formatPrice(Number(o.total))} lei
        </span>
        <span className="text-[15px] text-[var(--color-text-muted)] sm:block">
          {o.pieces} {o.pieces === 1 ? "bucată" : "bucăți"}, {formatDateTime(o.createdAt)}
        </span>
      </p>
      <div className="flex items-center justify-between gap-3 sm:contents">
        <span>
          <StatusBadge status={o.status} />
        </span>
        <div className="relative z-10 sm:justify-self-end">
          <OrderNextStep orderId={o.id} status={o.status} />
        </div>
      </div>
    </li>
  );
}
