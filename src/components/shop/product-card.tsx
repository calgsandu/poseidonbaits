"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Heart, ShoppingCart } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { refreshCart } from "@/actions/cart";
import { getAroma } from "@/lib/aroma";
import { SITE } from "@/lib/constants";
import { formatPrice } from "@/lib/format";
import type { ProductCardData } from "@/lib/product-card-data";
import { useCartStore } from "@/lib/stores/cart-store";
import { useWishlistStore } from "@/lib/stores/wishlist-store";
import { useHydrated } from "@/lib/stores/use-hydrated";

export function ProductCard({ product }: { product: ProductCardData }) {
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

  const aroma = getAroma(product.name);
  const details = [product.category, product.variantInfo].filter(Boolean).join(", ");

  return (
    <article className="product-tile group flex flex-col text-[var(--color-primary)]">
      <div
        className="relative aspect-square overflow-hidden rounded-2xl"
        style={{ backgroundColor: aroma.tint }}
      >
        <Link
          href={href}
          tabIndex={-1}
          aria-hidden
          className="relative block h-full w-full"
        >
          {/* Multiply lets the aroma colour through the white photo background. */}
          <Image
            src={product.image}
            alt=""
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className="product-shot object-cover mix-blend-multiply"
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
          className={`motion-press absolute right-2 top-2 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 hover:bg-white hover:text-rose-600 ${
            active ? "text-rose-600" : ""
          }`}
        >
          <Heart className={`h-[18px] w-[18px] ${active ? "fill-rose-600" : ""}`} />
        </button>
        {isDiscounted ? (
          <span className="font-display absolute left-0 top-3 rounded-r-lg bg-rose-700 px-3 pb-0.5 pt-1 text-2xl leading-none text-white">
            -{discountPercent}%
          </span>
        ) : promoLabel || product.isNew ? (
          <span className="absolute left-2 top-2 rounded-lg bg-[var(--color-neon)] px-2.5 py-1 text-xs font-bold text-[var(--color-primary-dark)]">
            {promoLabel ?? "Nou"}
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col px-0.5 pt-3">
        <h3 className="font-display text-xl uppercase leading-[1.05] tracking-[0.01em] line-clamp-2 sm:text-[1.4rem]">
          <Link href={href} className="hover:underline">
            {product.name}
          </Link>
        </h3>
        {details && (
          <p className="mt-1 text-[13px] text-[var(--color-text-muted)]">{details}</p>
        )}

        <div className="mt-auto pt-3">
          {product.price > 0 ? (
            <>
              <p className="flex flex-wrap items-baseline gap-x-2">
                <span
                  className={`font-display text-[1.7rem] leading-none ${
                    isDiscounted ? "text-rose-700" : ""
                  }`}
                >
                  {product.priceFrom && (
                    <span className="mr-1 font-sans text-sm font-normal text-[var(--color-text-muted)]">
                      de la
                    </span>
                  )}
                  {formatPrice(product.price)} lei
                </span>
                {isDiscounted && (
                  <s className="text-sm text-[var(--color-text-muted)]">
                    {formatPrice(product.compareAtPrice!)} lei
                  </s>
                )}
              </p>
              <button
                type="button"
                onClick={onAddToCart}
                disabled={adding}
                aria-label={`Adaugă ${product.name} în coș`}
                className={`btn mt-2.5 w-full ${added ? "btn-neon" : "btn-primary"}`}
              >
                {added ? (
                  <Check className="bite h-[18px] w-[18px]" />
                ) : (
                  <ShoppingCart className="h-[18px] w-[18px]" />
                )}
                {added ? "Adăugat" : "Adaugă în coș"}
              </button>
            </>
          ) : (
            <>
              <p className="font-display text-[1.7rem] leading-none">Preț la cerere</p>
              <a href={SITE.phoneHref} className="btn btn-line mt-2.5 w-full">
                Sună-ne
              </a>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
