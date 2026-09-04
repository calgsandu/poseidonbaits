"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  ShoppingCart,
} from "lucide-react";
import cloudinaryLoader from "@/lib/cloudinary-loader";
import type { ProductDetail, ProductDetailVariant } from "@/lib/db/queries";
import {
  filterImagesBySelection,
  findMatchingImageIndex,
  getAdjacentImageIndex,
} from "@/lib/product-image-rules";
import { useCartStore } from "@/lib/stores/cart-store";
import { useWishlistStore } from "@/lib/stores/wishlist-store";
import { useHydrated } from "@/lib/stores/use-hydrated";

const PLACEHOLDER = "/backgroundcategorii.webp";

type Props = { product: ProductDetail };

function formatPrice(value: number): string {
  return new Intl.NumberFormat("ro-MD", {
    maximumFractionDigits: Number.isInteger(value) ? 0 : 2,
  }).format(value);
}

function matchesSelection(
  variant: ProductDetailVariant,
  selected: Record<number, number | null>,
): boolean {
  for (const [typeIdStr, valueId] of Object.entries(selected)) {
    if (valueId === null) continue;
    const typeId = Number(typeIdStr);
    const opt = variant.options.find((o) => o.typeId === typeId);
    if (!opt || opt.valueId !== valueId) return false;
  }
  return true;
}

export function ProductDetail({ product }: Props) {
  const firstVariant = product.variants[0];
  const initialSelected = useMemo<Record<number, number | null>>(() => {
    const obj: Record<number, number | null> = {};
    for (const t of product.optionTypes) {
      obj[t.typeId] = firstVariant?.options.find(
        (o) => o.typeId === t.typeId,
      )?.valueId ?? null;
    }
    return obj;
  }, [product.optionTypes, firstVariant]);

  const images = useMemo(
    () =>
      product.images.length > 0
        ? product.images.map((image) => ({
            url: image.url,
            alt: image.altText ?? product.name,
            sortOrder: image.sortOrder,
            optionValues: image.optionValues,
          }))
        : [
            {
              url: PLACEHOLDER,
              alt: product.name,
              sortOrder: 0,
              optionValues: [],
            },
          ],
    [product.images, product.name],
  );

  const [selected, setSelected] = useState(initialSelected);
  // The gallery only ever shows the selected variant's images, so the active
  // index is an index into `gallery`, not into the full image list.
  const gallery = useMemo(
    () => filterImagesBySelection(images, selected),
    [images, selected],
  );
  const [activeImage, setActiveImage] = useState(0);
  const activeIndex = Math.min(activeImage, Math.max(gallery.length - 1, 0));
  const currentImage = gallery[activeIndex];
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const addToCart = useCartStore((s) => s.addItem);
  const toggleWishlist = useWishlistStore((s) => s.toggle);
  const isWishlisted = useWishlistStore((s) =>
    s.items.some((i) => i.slug === product.slug),
  );
  const hydrated = useHydrated();
  const galleryRef = useRef<HTMLDivElement>(null);

  const selectedVariant = useMemo<ProductDetailVariant | null>(() => {
    const fullySelected = product.optionTypes.every(
      (t) => selected[t.typeId] !== null && selected[t.typeId] !== undefined,
    );
    if (!fullySelected || product.variants.length === 0) return null;
    return (
      product.variants.find((v) => matchesSelection(v, selected)) ?? null
    );
  }, [product.optionTypes, product.variants, selected]);

  const price =
    selectedVariant && selectedVariant.price > 0
      ? selectedVariant.price
      : product.basePrice;
  const comparePrice =
    selectedVariant?.compareAtPrice ?? product.compareAtPrice;
  const isDiscounted =
    typeof comparePrice === "number" && comparePrice > price && price > 0;
  const discountPercent = isDiscounted
    ? Math.round(((comparePrice - price) / comparePrice) * 100)
    : 0;

  const promoBadge =
    !isDiscounted && product.promotionLabel ? product.promotionLabel : null;

  const maxStock = selectedVariant?.stock ?? 99;
  const inStock = selectedVariant ? selectedVariant.stock > 0 : false;

  const isValueDisabled = (typeId: number, valueId: number): boolean => {
    const probe: Record<number, number | null> = { ...selected, [typeId]: valueId };
    return !product.variants.some((v) => matchesSelection(v, probe));
  };

  const toggleValue = (typeId: number, valueId: number) => {
    const nextSelection = {
      ...selected,
      [typeId]: selected[typeId] === valueId ? null : valueId,
    };
    setSelected(nextSelection);
    setActiveImage(0);
    setAdded(false);
  };

  const primaryImageUrl = images[0]?.url ?? null;
  const matchingCartImage = findMatchingImageIndex(images, selected);
  const cartImageUrl =
    matchingCartImage !== null
      ? images[matchingCartImage]?.url ?? primaryImageUrl
      : primaryImageUrl;
  const optionsLabel = selectedVariant
    ? selectedVariant.options
        .map((o) => `${o.typeName}: ${o.value}`)
        .join(", ") || null
    : null;

  const onAddToCart = () => {
    if (product.variants.length > 0 && (!selectedVariant || !inStock)) return;
    addToCart({
      productId: product.id,
      variantId: selectedVariant?.id ?? null,
      slug: product.slug,
      name: product.name,
      categoryName: product.category?.name ?? null,
      unitPrice: price,
      compareAtPrice: comparePrice ?? null,
      imageUrl: cartImageUrl,
      weight: product.weight ?? null,
      optionsLabel,
      quantity,
      maxStock: selectedVariant?.stock ?? 99,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 5000);
  };

  const onToggleWishlist = () => {
    toggleWishlist({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      categoryName: product.category?.name ?? null,
      basePrice: product.basePrice,
      compareAtPrice: product.compareAtPrice ?? null,
      imageUrl: primaryImageUrl,
      weight: product.weight ?? null,
      isNew: product.isNew,
      promotionLabel: product.promotionLabel ?? null,
    });
  };

  const navigateImage = (direction: -1 | 1) => {
    setActiveImage((current) =>
      getAdjacentImageIndex(current, gallery.length, direction),
    );
  };

  // Switching images swaps the src of a live <img>, and the browser keeps
  // painting the previous frame until the new file lands. Warming the siblings
  // at the width the browser already picked makes every switch a cache hit.
  useEffect(() => {
    if (gallery.length < 2) return;

    const warm = () => {
      const rendered = galleryRef.current?.querySelector("img")?.currentSrc;
      const width = Number(rendered?.match(/(?:[,/]w_|[?&]w=)(\d+)/)?.[1]);
      if (!width) return;

      for (const image of gallery) {
        const preloader = new window.Image();
        preloader.src = cloudinaryLoader({ src: image.url, width });
      }
    };

    const timeoutId = window.setTimeout(warm, 400);
    return () => window.clearTimeout(timeoutId);
  }, [gallery]);

  return (
    <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
      <div className="flex flex-col gap-4">
        <div
          ref={galleryRef}
          className="relative aspect-[4/5] max-h-[70svh] overflow-hidden rounded-2xl bg-[var(--color-surface)] ring-1 ring-black/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-secondary)] sm:aspect-[5/4] md:aspect-[6/5] lg:aspect-square lg:max-h-none"
          role="group"
          aria-label="Galerie produs"
          tabIndex={gallery.length > 1 ? 0 : undefined}
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft") {
              event.preventDefault();
              navigateImage(-1);
            }
            if (event.key === "ArrowRight") {
              event.preventDefault();
              navigateImage(1);
            }
          }}
        >
          <Image
            key={currentImage?.url ?? PLACEHOLDER}
            src={currentImage?.url ?? PLACEHOLDER}
            alt={currentImage?.alt ?? product.name}
            fill
            sizes="(min-width: 1024px) 50vw, (min-width: 768px) 90vw, 100vw"
            className="object-cover"
            priority
          />
          <button
            type="button"
            aria-label={
              hydrated && isWishlisted
                ? "Elimină de la favorite"
                : "Adaugă la favorite"
            }
            aria-pressed={hydrated && isWishlisted}
            onClick={onToggleWishlist}
            className={`motion-press absolute right-4 top-4 z-10 flex h-12 w-12 items-center justify-center rounded-full border bg-white/95 shadow-sm ${
              hydrated && isWishlisted
                ? "border-rose-400 text-rose-500"
                : "border-black/10 text-[var(--color-primary)] hover:border-rose-400 hover:text-rose-500"
            }`}
          >
            <Heart
              className={`h-5 w-5 ${
                hydrated && isWishlisted ? "fill-rose-500" : ""
              }`}
            />
          </button>
          <div className="absolute left-4 top-4 flex flex-col items-start gap-2">
            {isDiscounted && (
              <span className="rounded-r-md bg-rose-600 px-4 py-2 text-sm font-black text-white shadow-[0_10px_24px_rgba(159,18,57,0.34)]">
                Reducere -{discountPercent}%
              </span>
            )}
            {promoBadge && (
              <span className="rounded-full bg-rose-500 px-4 py-1.5 text-[13px] font-bold text-white shadow-sm">
                {promoBadge}
              </span>
            )}
            {product.isNew && !isDiscounted && (
              <span className="rounded-full bg-[var(--color-neon)] px-2.5 py-0.5 text-[10px] font-bold text-[var(--color-primary)] shadow-sm">
                Nou
              </span>
            )}
          </div>
          {gallery.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Imaginea precedentă"
                onClick={() => navigateImage(-1)}
                className="motion-press absolute left-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/60 bg-white/90 text-[var(--color-primary)] shadow-md backdrop-blur-sm hover:bg-white sm:left-4 sm:h-12 sm:w-12"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                aria-label="Imaginea următoare"
                onClick={() => navigateImage(1)}
                className="motion-press absolute right-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/60 bg-white/90 text-[var(--color-primary)] shadow-md backdrop-blur-sm hover:bg-white sm:right-4 sm:h-12 sm:w-12"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}
        </div>
        {gallery.length > 1 && (
          <div className="flex flex-wrap justify-center gap-3">
            {gallery.map((img, i) => (
              <button
                key={img.url + i}
                type="button"
                onClick={() => setActiveImage(i)}
                aria-label={`Imaginea ${i + 1}`}
                className={`motion-press relative h-20 w-20 overflow-hidden rounded-xl ring-2 ${
                  i === activeIndex
                    ? "ring-[var(--color-secondary)]"
                    : "ring-black/10 hover:ring-black/30"
                }`}
              >
                <Image
                  src={img.url}
                  alt={img.alt}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-col gap-6">
        <div>
          <h1 className="font-display text-3xl uppercase leading-tight tracking-wide text-[var(--color-primary)] sm:text-4xl">
            {product.name}
          </h1>
          {product.weight && (
            <p className="mt-2 text-sm text-[var(--color-text-muted)]">
              {product.weight}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div>
            <span
              className={`font-display block text-4xl ${
                isDiscounted ? "text-rose-700" : "text-[var(--color-primary)]"
              }`}
            >
              {formatPrice(price)} lei
            </span>
          </div>
          {isDiscounted ? (
            <span className="pb-1 text-lg text-[var(--color-text-muted)] line-through">
              {formatPrice(comparePrice)} lei
            </span>
          ) : null}
          {!isDiscounted && comparePrice && comparePrice > price ? (
            <span className="text-lg text-[var(--color-text-muted)] line-through">
              {formatPrice(comparePrice)} lei
            </span>
          ) : null}
        </div>

        {product.optionTypes.map((t) => {
          const currentValueId = selected[t.typeId];
          return (
            <div key={t.typeId}>
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[var(--color-primary)]">
                  {t.typeName}
                </h3>
                {currentValueId !== null && currentValueId !== undefined && (
                  <span className="text-sm text-[var(--color-primary)]">
                    {t.values.find((v) => v.id === currentValueId)?.value}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {t.values.map((v) => {
                  const isSelected = currentValueId === v.id;
                  const disabled = !isSelected && isValueDisabled(t.typeId, v.id);
                  return (
                    <button
                      key={v.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => toggleValue(t.typeId, v.id)}
                      className={`motion-press rounded-full border px-4 py-2 text-sm font-semibold ${
                        isSelected
                          ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white"
                          : disabled
                            ? "cursor-not-allowed border-black/10 bg-white text-[var(--color-text-muted)] line-through opacity-50"
                            : "border-black/10 bg-white text-[var(--color-primary)] hover:border-[var(--color-primary)]"
                      }`}
                    >
                      {v.value}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}

        {product.variants.length > 0 && !selectedVariant && (
          <p className="text-sm text-rose-600">
            Această combinație nu este disponibilă. Alege alte opțiuni.
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center rounded-full border border-black/10 bg-white">
            <button
              type="button"
              aria-label="Scade cantitate"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="motion-press flex h-10 w-10 items-center justify-center text-[var(--color-primary)] hover:text-[var(--color-secondary)] sm:h-12 sm:w-12"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="min-w-[2rem] text-center font-display text-base text-[var(--color-primary)] sm:min-w-[2.5rem] sm:text-lg">
              {quantity}
            </span>
            <button
              type="button"
              aria-label="Crește cantitate"
              onClick={() => setQuantity((q) => Math.min(maxStock, q + 1))}
              className="motion-press flex h-10 w-10 items-center justify-center text-[var(--color-primary)] hover:text-[var(--color-secondary)] sm:h-12 sm:w-12"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            disabled={
              product.variants.length > 0 && (!selectedVariant || !inStock)
            }
            onClick={onAddToCart}
            className={`motion-press flex h-10 flex-1 min-w-[12rem] items-center justify-center gap-2 rounded-full px-5 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-50 sm:h-12 sm:min-w-[14rem] sm:px-6 sm:text-sm ${
              added
                ? "bg-[var(--color-neon)] text-[var(--color-primary)] shadow-[0_0_22px_rgba(210,255,67,0.55)]"
                : "bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-hover)]"
            }`}
          >
            {added ? (
              <>
                <Check className="h-4 w-4" />
                Adăugat în coș
              </>
            ) : (
              <>
                <ShoppingCart className="h-4 w-4" />
                Adaugă în coș
              </>
            )}
          </button>

        </div>

      </div>

      {product.description && (
        <div className="border-t border-black/10 pt-6 lg:col-span-2">
          <h2 className="font-display mb-3 text-lg uppercase tracking-wide text-[var(--color-primary)]">
            Descriere
          </h2>
          <p className="whitespace-pre-line text-sm leading-relaxed text-[var(--color-primary)]/90 lg:max-w-5xl lg:text-lg lg:leading-8">
            {product.description}
          </p>
        </div>
      )}
    </div>
  );
}
