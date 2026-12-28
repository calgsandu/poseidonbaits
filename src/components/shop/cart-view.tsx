"use client";

import Link from "next/link";
import { X } from "lucide-react";
import {
  FreeShippingBar,
  OrderTotals,
  ProductThumb,
} from "@/components/shop/order-parts";
import { QuantityStepper } from "@/components/shop/quantity-stepper";
import { CartViewSkeleton } from "@/components/shop/skeletons";
import { EmptyState } from "@/components/ui/page-header";
import { formatPrice } from "@/lib/format";
import { getShippingCost, type ShippingRates } from "@/lib/shipping";
import { useCartStore, useCartSubtotal } from "@/lib/stores/cart-store";
import { useFreshCart } from "@/lib/stores/use-fresh-cart";
import { useHydrated } from "@/lib/stores/use-hydrated";

export function CartView({ shipping }: { shipping: ShippingRates }) {
  useFreshCart();
  const hydrated = useHydrated();
  const items = useCartStore((s) => s.items);
  const setQuantity = useCartStore((s) => s.setQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const subtotal = useCartSubtotal();

  if (!hydrated) return <CartViewSkeleton />;

  if (items.length === 0) {
    return (
      <EmptyState
        title="Încă nu ai nimic în coș"
        action={
          <Link href="/magazin" className="btn btn-primary">
            Alege nada
          </Link>
        }
      >
        Ce adaugi din magazin apare aici și te așteaptă până te întorci.
      </EmptyState>
    );
  }

  const shippingCost = getShippingCost(subtotal, shipping);
  const total = subtotal + shippingCost;

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_23rem] lg:gap-14">
      <div>
        <ul className="divide-y divide-[var(--color-primary)]/12 border-y border-[var(--color-primary)]/12">
          {items.map((item) => (
            <li key={item.key} className="flex gap-4 py-4 sm:gap-5 sm:py-5">
              <Link href={`/magazin/${item.slug}`} tabIndex={-1} aria-hidden className="shrink-0">
                <ProductThumb
                  imageUrl={item.imageUrl}
                  className="h-24 w-24 sm:h-32 sm:w-32"
                />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex gap-2">
                  <div className="min-w-0 flex-1">
                    <h2 className="font-display text-xl uppercase leading-none sm:text-3xl">
                      <Link href={`/magazin/${item.slug}`} className="hover:underline">
                        {item.name}
                      </Link>
                    </h2>
                    {item.needsVariant ? (
                      <p className="mt-1.5 text-[15px] font-semibold text-rose-700">
                        <Link href={`/magazin/${item.slug}`} className="underline underline-offset-4">
                          Alege varianta
                        </Link>
                        , apoi scoate linia aceasta.
                      </p>
                    ) : (
                      <p className="mt-1.5 text-[15px] text-[var(--color-text-muted)]">
                        {item.optionsLabel ?? item.categoryName}
                      </p>
                    )}
                    {item.maxStock === 0 && (
                      <p className="mt-1 text-[15px] font-semibold text-rose-700">
                        S-a epuizat între timp
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    aria-label={`Scoate ${item.name} din coș`}
                    onClick={() => removeItem(item.key)}
                    className="-mr-2 -mt-2 flex h-11 w-11 shrink-0 items-center justify-center text-[var(--color-text-muted)] hover:text-rose-700"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <div className="mt-auto flex items-end justify-between gap-3 pt-3">
                  <QuantityStepper
                    value={item.quantity}
                    max={item.maxStock || 999}
                    onChange={(quantity) => setQuantity(item.key, quantity)}
                    label={`Cantitate ${item.name}`}
                    className="h-11"
                  />
                  <p className="text-right">
                    {item.quantity > 1 && (
                      <span className="block text-sm text-[var(--color-text-muted)]">
                        {formatPrice(item.unitPrice)} lei bucata
                      </span>
                    )}
                    <span className="font-display text-2xl leading-none sm:text-3xl">
                      {formatPrice(item.unitPrice * item.quantity)} lei
                    </span>
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <Link href="/magazin" className="mt-4 inline-block py-2 text-[15px] font-semibold underline underline-offset-4">
          Mai adaugă produse
        </Link>
        {items.length > 3 && (
          <div className="sticky bottom-0 z-20 -mx-4 flex items-center justify-between gap-4 bg-white px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-8px_24px_rgba(1,36,59,.14)] lg:hidden">
            <span className="font-display text-3xl leading-none">{formatPrice(total)} lei</span>
            <Link href="/checkout" className="btn btn-neon">
              La livrare
            </Link>
          </div>
        )}
      </div>

      <aside className="self-start rounded-2xl bg-[var(--color-surface)] p-5 sm:p-6 lg:sticky lg:top-[calc(var(--header-h)+1.5rem)]">
        <FreeShippingBar subtotal={subtotal} shipping={shipping} />
        <div className="mt-6">
          <OrderTotals subtotal={subtotal} shippingCost={shippingCost} total={total} />
        </div>
        <Link href="/checkout" className="btn btn-neon mt-6 h-12 w-full text-base sm:h-14 sm:text-[17px]">
          Mai departe la livrare
        </Link>
      </aside>
    </div>
  );
}
