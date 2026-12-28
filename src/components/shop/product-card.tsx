"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Heart, Phone, ShoppingCart } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { refreshCart } from "@/actions/cart";
import { SITE } from "@/lib/constants";
import { formatPrice } from "@/lib/format";
import type { ProductCardData } from "@/lib/product-card-data";
import { useCartStore } from "@/lib/stores/cart-store";
import { useWishlistStore } from "@/lib/stores/wishlist-store";
import { useHydrated } from "@/lib/stores/use-hydrated";

export function ProductCard({
  product,
  priority = false,
}: {
  product: ProductCardData;
  priority?: boolean;
}) {
  const addToCart = useCartStore((s) => s.addItem);
  const toggleWishlist = useWishlistStore((s) => s.toggle);
  const isWishlisted = useWishlistStore((s) =>
    s.items.some((i) => i.slug === product.slug),
  );
  const hydrated = useHydrated();
  const router = useRouter();
  const href = `/magazin/${product.slug}${
    product.variantId ? `?varianta=${product.variantId}` : ""
  }`;

  const onToggle = () => {
    toggleWishlist({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      categoryName: product.category,
      basePrice: product.price,
      priceFrom: product.priceFrom,
      compareAtPrice: product.compareAtPrice ?? null,
      imageUrl: product.image,
      weight: product.weight ?? null,
      isNew: product.isNew ?? false,
      promotionLabel: product.discountLabel ?? null,
    });
  };

  const active = hydrated && isWishlisted;
  const [added, setAdded] = useState(false);
  const [adding, setAdding] = useState(false);
  const addedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isDiscounted =
    typeof product.compareAtPrice === "number" &&
    product.compareAtPrice > product.price &&
    product.price > 0;
  const discountPercent = isDiscounted
    ? Math.round(
        ((product.compareAtPrice! - product.price) / product.compareAtPrice!) *
          100,
      )
    : 0;
  const promoLabel =
    !isDiscounted && product.discountLabel ? product.discountLabel : null;

  useEffect(() => {
    return () => {
      if (addedTimer.current) clearTimeout(addedTimer.current);
    };
  }, []);

  // Asks the server, because the card doesn't know the product's variants: the
  // only one is added directly, several are chosen on the product page.
  const onAddToCart = async () => {
    setAdding(true);
    const line = await refreshCart([
      {
        key: `${product.id}:base`,
        productId: product.id,
        variantId: null,
        slug: product.slug,
        name: product.name,
        categoryName: product.category,
        unitPrice: product.price,
        compareAtPrice: product.compareAtPrice ?? null,
        imageUrl: product.image,
        weight: product.weight ?? null,
        optionsLabel: product.variantInfo ?? null,
        quantity: 1,
        maxStock: 99,
      },
    ])
      .then((lines) => lines?.[0])
      .catch(() => null);
    setAdding(false);

    if (!line || line.needsVariant || line.maxStock <= 0) {
      router.push(href);
      return;
    }
    addToCart(line);
    setAdded(true);
    if (addedTimer.current) clearTimeout(addedTimer.current);
    addedTimer.current = setTimeout(() => setAdded(false), 5000);
  };

  return (
    <article
      className={`motion-card motion-card-lift group flex flex-col overflow-hidden rounded-2xl bg-white text-[var(--color-primary)] shadow-sm ring-1 hover:shadow-xl ${
        isDiscounted
          ? "ring-2 ring-rose-500/80 shadow-[0_14px_35px_rgba(220,53,69,0.18)]"
          : "ring-black/5"
      }`}
    >
      <div className="relative aspect-square overflow-hidden bg-[var(--color-surface)]">
        <Link
          href={href}
          className="relative block h-full w-full"
        >
          <Image
            src={product.image}
            alt={product.name}
            fill
            preload={priority}
            sizes="(min-width: 1024px) 300px, (min-width: 640px) 33vw, 50vw"
            className="motion-image object-cover group-hover:scale-[1.015]"
          />
        </Link>
        <button
          type="button"
          aria-label={
            active
              ? `Elimină ${product.name} de la favorite`
              : `Adaugă ${product.name} la favorite`
          }
          aria-pressed={active}
          onClick={onToggle}
          className={`motion-press absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full shadow ${
            active
              ? "bg-white text-rose-500"
              : "bg-white/90 text-[var(--color-primary)] hover:bg-white hover:text-rose-500"
          }`}
        >
          <Heart className={`h-4 w-4 ${active ? "fill-rose-500" : ""}`} />
        </button>
        {isDiscounted && (
          <div className="absolute left-0 top-5 z-10 flex items-center gap-2 rounded-r-md bg-rose-600 px-3 py-2 text-white shadow-[0_10px_24px_rgba(159,18,57,0.34)] sm:px-4">
            <span className="text-[11px] font-bold leading-none">
              Reducere
            </span>
            <span className="font-display text-2xl leading-none tracking-wide">
              -{discountPercent}%
            </span>
          </div>
        )}
        <div className="absolute left-3 top-3 flex flex-col items-start gap-1">
          {promoLabel && (
            <span className="rounded-full bg-rose-500 px-3 py-1 text-[11px] font-bold text-white shadow-sm">
              {promoLabel}
            </span>
          )}
          {product.isNew && !isDiscounted && (
            <span className="rounded-full bg-[var(--color-neon)] px-2 py-0.5 text-[9px] font-bold text-[var(--color-primary)] shadow-sm">
              Nou
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="font-display text-lg uppercase leading-tight tracking-wide line-clamp-2">
          <Link href={href}>{product.name}</Link>
        </h3>
        <p className="text-xs text-[var(--color-text-muted)]">
          {[product.category, product.variantInfo].filter(Boolean).join(", ")}
        </p>

        <div className="mt-auto flex items-end justify-between gap-3 pt-2">
          <div className="min-w-0">
            <span
              className={`font-display block text-2xl ${
                isDiscounted ? "text-rose-700" : "text-[var(--color-primary)]"
              }`}
            >
              {product.priceFrom && (
                <span className="mr-1 font-sans text-xs font-normal normal-case text-[var(--color-text-muted)]">
                  de la
                </span>
              )}
              {product.price > 0 ? `${formatPrice(product.price)} lei` : "Preț la cerere"}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price ? (
              <span className="text-sm text-[var(--color-text-soft)] line-through">
                {formatPrice(product.compareAtPrice)} lei
              </span>
            ) : null}
          </div>

          {product.price > 0 ? (
            <button
              type="button"
              onClick={onAddToCart}
              disabled={adding}
              aria-label={`Adaugă ${product.name} în coș`}
              className={`motion-press flex h-9 w-9 shrink-0 items-center justify-center rounded-full shadow-sm disabled:opacity-60 sm:h-11 sm:w-11 ${
                added
                  ? "bg-[var(--color-neon)] text-[var(--color-primary)] shadow-[0_0_18px_rgba(210,255,67,0.55)]"
                  : "bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-hover)]"
              }`}
            >
              {added ? (
                <Check className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
              ) : (
                <ShoppingCart className="h-4 w-4 text-white sm:h-[18px] sm:w-[18px]" />
              )}
            </button>
          ) : (
            <a
              href={SITE.phoneHref}
              aria-label={`Sună-ne pentru prețul la ${product.name}`}
              className="motion-press flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary)] text-white shadow-sm hover:bg-[var(--color-primary-hover)] sm:h-11 sm:w-11"
            >
              <Phone className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
