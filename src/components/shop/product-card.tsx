"use client";

import Image from "next/image";
import Link from "next/link";
import { Check, Heart, ShoppingCart } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useCartStore } from "@/lib/stores/cart-store";
import { useWishlistStore } from "@/lib/stores/wishlist-store";
import { useHydrated } from "@/lib/stores/use-hydrated";

export type ProductCardData = {
  id: string;
  slug: string;
  name: string;
  category: string;
  variantInfo?: string;
  price: number;
  compareAtPrice?: number;
  image: string;
  isNew?: boolean;
  discountLabel?: string;
  weight?: string;
};

export function ProductCard({ product }: { product: ProductCardData }) {
  const addToCart = useCartStore((s) => s.addItem);
  const toggleWishlist = useWishlistStore((s) => s.toggle);
  const isWishlisted = useWishlistStore((s) =>
    s.items.some((i) => i.slug === product.slug),
  );
  const hydrated = useHydrated();

  const onToggle = () => {
    toggleWishlist({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      categoryName: product.category,
      basePrice: product.price,
      compareAtPrice: product.compareAtPrice ?? null,
      imageUrl: product.image,
      weight: product.weight ?? null,
      isNew: product.isNew ?? false,
      promotionLabel: product.discountLabel ?? null,
    });
  };

  const active = hydrated && isWishlisted;
  const [added, setAdded] = useState(false);
  const addedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (addedTimer.current) clearTimeout(addedTimer.current);
    };
  }, []);

  const onAddToCart = () => {
    addToCart({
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
    });
    setAdded(true);
    if (addedTimer.current) clearTimeout(addedTimer.current);
    addedTimer.current = setTimeout(() => setAdded(false), 5000);
  };

  return (
    <article className="motion-card motion-card-lift group flex flex-col overflow-hidden rounded-2xl bg-white text-[var(--color-primary)] shadow-sm ring-1 ring-black/5 hover:shadow-xl">
      <div className="relative aspect-square overflow-hidden bg-[var(--color-surface)]">
        <Link
          href={`/magazin/${product.slug}`}
          className="relative block h-full w-full"
        >
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className="motion-image object-cover group-hover:scale-[1.015]"
          />
        </Link>
        <button
          type="button"
          aria-label={active ? "Elimină de la favorite" : "Adaugă la favorite"}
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
        <div className="absolute left-3 top-3 flex flex-col items-start gap-1">
          {product.discountLabel && (
            <span className="rounded-full bg-rose-500 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white shadow-sm">
              {product.discountLabel}
            </span>
          )}
          {product.isNew && (
            <span className="rounded-full bg-[var(--color-neon)] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[var(--color-primary)] shadow-sm">
              Nou
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
          {product.category}
        </p>
        <h3 className="font-display text-lg uppercase leading-tight tracking-wide line-clamp-2">
          <Link href={`/magazin/${product.slug}`}>{product.name}</Link>
        </h3>
        {product.variantInfo && (
          <p className="text-xs text-[var(--color-text-muted)]">{product.variantInfo}</p>
        )}

        <div className="mt-auto flex items-end justify-between gap-3 pt-2">
          <div className="min-w-0">
            <span className="font-display block text-2xl text-[var(--color-primary)]">
              {product.price} lei
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price ? (
              <span className="text-sm text-[var(--color-text-soft)] line-through">
                {product.compareAtPrice} lei
              </span>
            ) : null}
          </div>

          <button
            type="button"
            onClick={onAddToCart}
            aria-label={`Adaugă ${product.name} în coș`}
            className={`motion-press flex h-9 w-9 shrink-0 items-center justify-center rounded-full shadow-sm sm:h-11 sm:w-11 ${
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
        </div>
      </div>
    </article>
  );
}
