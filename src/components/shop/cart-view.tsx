"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCartStore } from "@/lib/stores/cart-store";
import { useFreshCart } from "@/lib/stores/use-fresh-cart";
import { useHydrated } from "@/lib/stores/use-hydrated";
import { getShippingCost, type ShippingRates } from "@/lib/shipping";
import { CartViewSkeleton } from "@/components/shop/skeletons";

const PLACEHOLDER = "/backgroundcategorii.webp";

export function CartView({ shipping }: { shipping: ShippingRates }) {
  useFreshCart();
  const hydrated = useHydrated();
  const items = useCartStore((s) => s.items);
  const setQuantity = useCartStore((s) => s.setQuantity);
  const removeItem = useCartStore((s) => s.removeItem);

  if (!hydrated) {
    return <CartViewSkeleton />;
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-black/10 bg-white py-16 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--color-surface)] text-[var(--color-primary)]">
          <ShoppingBag className="h-7 w-7" />
        </div>
        <p className="font-display text-xl uppercase tracking-wide">
          Coșul tău este gol
        </p>
        <p className="text-sm text-[var(--color-text-muted)]">
          Adaugă produse ca să continui.
        </p>
        <Link
          href="/magazin"
          className="motion-press mt-2 inline-flex h-11 items-center justify-center rounded-full bg-[var(--color-primary)] px-6 text-sm font-bold text-white! hover:bg-[var(--color-primary-hover)] hover:text-white visited:text-white focus-visible:text-white"
        >
          Vezi produsele
        </Link>
      </div>
    );
  }

  const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
  const shippingCost = getShippingCost(subtotal, shipping);
  const freeShipping = shippingCost === 0;
  const total = subtotal + shippingCost;
  const remaining = Math.max(0, shipping.freeThreshold - subtotal);

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <div className="flex flex-col gap-3">
        {items.map((item) => (
          <article
            key={item.key}
            className="flex gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5"
          >
            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-[var(--color-surface)] sm:h-28 sm:w-28">
              <Image
                src={item.imageUrl ?? PLACEHOLDER}
                alt={item.name}
                fill
                sizes="112px"
                className="object-cover"
              />
            </div>

            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  {item.categoryName && (
                    <p className="text-[11px] font-semibold text-[var(--color-text-muted)]">
                      {item.categoryName}
                    </p>
                  )}
                  <h3 className="font-display text-base uppercase leading-tight tracking-wide sm:text-lg">
                    <Link href={`/magazin/${item.slug}`} className="hover:text-[var(--color-primary-hover)]">
                      {item.name}
                    </Link>
                  </h3>
                  {item.needsVariant ? (
                    <p className="mt-0.5 text-xs font-semibold text-rose-700">
                      <Link
                        href={`/magazin/${item.slug}`}
                        className="underline"
                      >
                        Alege varianta
                      </Link>
                      , apoi elimină această linie.
                    </p>
                  ) : item.optionsLabel ? (
                    <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                      {item.optionsLabel}
                    </p>
                  ) : null}
                </div>
                <button
                  type="button"
                  aria-label="Elimină din coș"
                  onClick={() => removeItem(item.key)}
                  className="motion-press shrink-0 text-[var(--color-text-muted)] hover:text-rose-500"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-auto flex items-end justify-between gap-3 pt-2">
                <div className="flex items-center rounded-full border border-black/10">
                  <button
                    type="button"
                    aria-label="Scade cantitate"
                    onClick={() => setQuantity(item.key, item.quantity - 1)}
                    disabled={item.quantity <= 1}
                    className="motion-press flex h-9 w-9 items-center justify-center text-[var(--color-primary)] hover:text-[var(--color-secondary)] disabled:opacity-40"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="min-w-[2rem] text-center font-display text-sm">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Crește cantitate"
                    onClick={() => setQuantity(item.key, item.quantity + 1)}
                    disabled={item.quantity >= (item.maxStock || 999)}
                    className="motion-press flex h-9 w-9 items-center justify-center text-[var(--color-primary)] hover:text-[var(--color-secondary)] disabled:opacity-40"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="text-right">
                  <div className="font-display text-lg text-[var(--color-primary)]">
                    {item.unitPrice * item.quantity} lei
                  </div>
                  {item.quantity > 1 && (
                    <div className="text-xs text-[var(--color-text-muted)]">
                      {item.unitPrice} lei × {item.quantity}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      <aside className="lg:sticky lg:top-28 lg:self-start">
        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5">
          <h2 className="font-display text-xl uppercase tracking-wide">
            Sumar comandă
          </h2>

          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-[var(--color-text-muted)]">Subtotal</dt>
              <dd className="font-semibold">{subtotal} lei</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[var(--color-text-muted)]">Livrare</dt>
              <dd className="font-semibold">
                {freeShipping ? "Gratuită" : `${shippingCost} lei`}
              </dd>
            </div>
            {!freeShipping && remaining > 0 && (
              <p className="rounded-lg bg-[var(--color-surface)] px-3 py-2 text-xs text-[var(--color-text-muted)]">
                Mai adaugă <strong>{remaining} lei</strong> pentru livrare gratuită.
              </p>
            )}
            <div className="h-px bg-black/10" />
            <div className="flex items-baseline justify-between">
              <dt className="font-display text-base uppercase tracking-wide">Total</dt>
              <dd className="font-display text-2xl">{total} lei</dd>
            </div>
          </dl>

          <Link
            href="/checkout"
            className="motion-press mt-6 flex h-12 items-center justify-center rounded-full bg-[var(--color-primary)] text-sm font-bold text-white! hover:bg-[var(--color-primary-hover)] hover:text-white visited:text-white focus-visible:text-white"
          >
            Finalizează comanda
          </Link>

          <Link
            href="/magazin"
            className="motion-press mt-3 block text-center text-xs font-semibold text-[var(--color-text-muted)] hover:text-[var(--color-primary)]"
          >
            Continuă cumpărăturile
          </Link>
        </div>
      </aside>
    </div>
  );
}
