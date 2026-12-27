import Image from "next/image";
import { Check } from "lucide-react";
import { getAroma } from "@/lib/aroma";
import { formatPrice } from "@/lib/format";
import { ORDER_FLOW, ORDER_STATUS, type OrderStatus } from "@/lib/order-status";
import { getShippingCost, type ShippingRates } from "@/lib/shipping";

export function ProductThumb({
  name,
  imageUrl,
  className = "h-16 w-16",
}: {
  name: string;
  imageUrl: string | null | undefined;
  className?: string;
}) {
  return (
    <span
      className={`relative block shrink-0 overflow-hidden rounded-xl ${className}`}
      style={{ backgroundColor: getAroma(name).tint }}
    >
      {imageUrl && (
        <Image
          src={imageUrl}
          alt=""
          fill
          sizes="128px"
          className="object-cover mix-blend-multiply"
        />
      )}
    </span>
  );
}

/** How far the cart is from free delivery. */
export function FreeShippingBar({
  subtotal,
  shipping,
}: {
  subtotal: number;
  shipping: ShippingRates;
}) {
  const free = getShippingCost(subtotal, shipping) === 0;
  return (
    <div>
      <p className="text-[15px]">
        {free ? (
          <strong>Livrarea e gratuită.</strong>
        ) : (
          <>
            Mai adaugă de{" "}
            <strong className="whitespace-nowrap">
              {formatPrice(shipping.freeThreshold - subtotal)} lei
            </strong>{" "}
            și livrarea e gratuită.
          </>
        )}
      </p>
      <div aria-hidden className="mt-2 h-2.5 overflow-hidden rounded-full bg-white">
        <div
          className="h-full origin-left rounded-full bg-[var(--water-top)] transition-transform duration-500"
          style={{
            transform: `scaleX(${free ? 1 : subtotal / shipping.freeThreshold})`,
          }}
        />
      </div>
    </div>
  );
}

export function OrderTotals({
  subtotal,
  shippingCost,
  total,
}: {
  subtotal: number;
  shippingCost: number;
  total: number;
}) {
  return (
    <dl className="grid gap-2 text-[16px]">
      <div className="flex justify-between gap-4">
        <dt>Produse</dt>
        <dd>{formatPrice(subtotal)} lei</dd>
      </div>
      <div className="flex justify-between gap-4">
        <dt>Livrare</dt>
        <dd>{shippingCost === 0 ? "Gratuită" : `${formatPrice(shippingCost)} lei`}</dd>
      </div>
      <div className="mt-2 flex items-baseline justify-between gap-4 border-t border-[var(--color-primary)]/15 pt-3">
        <dt className="text-lg font-bold">Total</dt>
        <dd className="font-display text-4xl leading-none">{formatPrice(total)} lei</dd>
      </div>
    </dl>
  );
}

export function StatusBadge({ status }: { status: OrderStatus }) {
  const { label, badge } = ORDER_STATUS[status];
  return (
    <span className={`inline-block whitespace-nowrap rounded-lg px-2.5 py-1 text-sm font-bold ${badge}`}>
      {label}
    </span>
  );
}

const STEP_NAME: Record<(typeof ORDER_FLOW)[number], string> = {
  pending: "Primită",
  confirmed: "Confirmată",
  processing: "Se pregătește",
  shipped: "Pe drum",
  delivered: "Livrată",
};

/** Where the order is on its way. Cancelled orders have no way to show. */
export function OrderTrack({ status }: { status: OrderStatus }) {
  const at = (ORDER_FLOW as readonly OrderStatus[]).indexOf(status);
  if (at < 0) return null;
  return (
    <ol className="grid grid-cols-5">
      {ORDER_FLOW.map((step, i) => {
        const done = i <= at;
        return (
          <li
            key={step}
            aria-current={i === at ? "step" : undefined}
            className="relative text-center"
          >
            {i > 0 && (
              <span
                aria-hidden
                className={`absolute right-1/2 top-[13px] h-[3px] w-full ${done ? "bg-[var(--water-top)]" : "bg-[#d3e0e9]"}`}
              />
            )}
            <span
              aria-hidden
              className={`relative z-10 mx-auto flex h-7 w-7 items-center justify-center rounded-full ${
                i === at
                  ? "bg-[var(--color-neon)] text-[var(--color-primary-dark)]"
                  : done
                    ? "bg-[var(--water-top)] text-white"
                    : "border-[3px] border-[#d3e0e9] bg-white"
              }`}
            >
              {done && <Check className="h-4 w-4" strokeWidth={3} />}
            </span>
            <span
              className={`mt-2 block text-[12.5px] leading-tight sm:text-[15px] ${
                i === at ? "font-bold" : done ? "" : "text-[var(--color-text-muted)]"
              }`}
            >
              {STEP_NAME[step]}
              {i < at && <span className="sr-only"> (gata)</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
