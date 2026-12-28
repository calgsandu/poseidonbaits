"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  Phone,
  ShoppingCart,
  Truck,
} from "lucide-react";
import Link from "next/link";
import { BaitDrawing } from "@/components/shop/bait-drawing";
import { QuantityStepper } from "@/components/shop/quantity-stepper";
import { Wave } from "@/components/ui/wave";
import { getAroma } from "@/lib/aroma";
import { getBaitBehavior } from "@/lib/bait-behavior";
import cloudinaryLoader from "@/lib/cloudinary-loader";
import { SITE } from "@/lib/constants";
import type { ProductDetail, ProductDetailVariant } from "@/lib/db/queries";
import {
  filterImagesBySelection,
  findMatchingImageIndex,
  getAdjacentImageIndex,
} from "@/lib/product-image-rules";
import {
  dropIncompleteVariants,
  findVariantByPhoto,
  pickVariant,
} from "@/lib/variant-selection";
import { getUnitPrice } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import type { ShippingRates } from "@/lib/shipping";
import { useCartStore } from "@/lib/stores/cart-store";
import { useWishlistStore } from "@/lib/stores/wishlist-store";
import { useHydrated } from "@/lib/stores/use-hydrated";

const PLACEHOLDER = "/backgroundcategorii.webp";

type Props = {
  product: ProductDetail;
  /** Rendered on the server, where the HTML is sanitized. */
  description?: ReactNode;
  initialVariantId?: string;
  shipping: ShippingRates;
};

export function ProductDetail({
  product,
  description,
  initialVariantId,
  shipping,
}: Props) {
  // The selection is always a real variant, so there is no dead-end combination
  // the customer would have to deselect their way out of.
  const variants = useMemo(
    () => dropIncompleteVariants(product.variants),
    [product.variants],
  );
  const defaultVariant =
    findVariantByPhoto(variants, product.images[0]) ?? variants[0] ?? null;
  const [variantId, setVariantId] = useState(
    initialVariantId ?? defaultVariant?.id ?? null,
  );
  const [recentTypeIds, setRecentTypeIds] = useState<number[]>([]);
  const selectedVariant: ProductDetailVariant | null =
    variants.find((v) => v.id === variantId) ?? defaultVariant;
  const selected = useMemo<Record<number, number | null>>(() => {
    const obj: Record<number, number | null> = {};
    for (const t of product.optionTypes) {
      obj[t.typeId] =
        selectedVariant?.options.find((o) => o.typeId === t.typeId)?.valueId ??
        null;
    }
    return obj;
  }, [product.optionTypes, selectedVariant]);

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

  const price = getUnitPrice(product.basePrice, selectedVariant?.price ?? null);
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
  const soldOut = selectedVariant !== null && selectedVariant.stock <= 0;

  const selectValue = (typeId: number, valueId: number) => {
    if (!selectedVariant || selected[typeId] === valueId) return;
    const next = pickVariant(
      variants,
      selectedVariant,
      typeId,
      valueId,
      recentTypeIds,
    );
    setVariantId(next.id);
    setRecentTypeIds((ids) => [typeId, ...ids.filter((id) => id !== typeId)]);
    setQuantity((q) => Math.max(1, Math.min(q, next.stock)));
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
    if (soldOut) return;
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
      basePrice: price,
      compareAtPrice: comparePrice ?? null,
      imageUrl: cartImageUrl,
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

  const aroma = getAroma(product.name);
  const behavior = getBaitBehavior(product.category?.slug);

  // On phones the button scrolls away; a small bar takes over until it is back.
  const buyRef = useRef<HTMLDivElement>(null);
  const [showBar, setShowBar] = useState(false);
  useEffect(() => {
    if (!buyRef.current) return;
    // The endless bottom margin keeps a button below the fold "in view", so the
    // observer also fires when the page jumps right past it.
    const observer = new IntersectionObserver(
      ([entry]) => setShowBar(!entry!.isIntersecting),
      { rootMargin: "0px 0px 99999px 0px" },
    );
    observer.observe(buyRef.current);
    return () => observer.disconnect();
  }, []);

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

  const isFavorite = hydrated && isWishlisted;
  const badge = isDiscounted ? null : (promoBadge ?? (product.isNew ? "Nou" : null));
  const buyLabel = soldOut ? (
    "Stoc epuizat"
  ) : added ? (
    <>
      <Check aria-hidden className="bite h-5 w-5" />
      Adăugat în coș
    </>
  ) : (
    <>
      <ShoppingCart aria-hidden className="h-5 w-5" />
      Adaugă în coș
    </>
  );
  const buyClass = `btn ${added ? "btn-neon" : "btn-primary"}`;

  return (
    <>
      <div className="grid gap-7 lg:grid-cols-[1.08fr_1fr] lg:gap-14">
        <div>
          <div
            ref={galleryRef}
            className="relative -mx-4 aspect-square max-h-[78svh] overflow-hidden sm:mx-auto sm:w-full sm:rounded-2xl lg:max-h-none"
            style={{ backgroundColor: aroma.tint }}
            role="group"
            aria-label="Pozele produsului"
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
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover mix-blend-multiply"
              priority
            />
            <button
              type="button"
              aria-label={isFavorite ? "Elimină de la favorite" : "Adaugă la favorite"}
              aria-pressed={isFavorite}
              onClick={onToggleWishlist}
              className={`motion-press absolute right-4 top-4 flex h-12 w-12 items-center justify-center rounded-full bg-white/95 hover:text-rose-600 ${
                isFavorite ? "text-rose-600" : ""
              }`}
            >
              <Heart className={`h-[22px] w-[22px] ${isFavorite ? "fill-rose-600" : ""}`} />
            </button>
            {isDiscounted && (
              <span className="font-display absolute left-0 top-5 rounded-r-xl bg-rose-700 px-4 pb-1 pt-1.5 text-4xl leading-none text-white">
                -{discountPercent}%
              </span>
            )}
            {badge && (
              <span className="absolute left-4 top-4 rounded-lg bg-[var(--color-neon)] px-3 py-1.5 text-sm font-bold text-[var(--color-primary-dark)]">
                {badge}
              </span>
            )}
            {gallery.length > 1 && (
              <div className="absolute bottom-4 right-4 flex gap-2">
                <button
                  type="button"
                  aria-label="Poza dinainte"
                  onClick={() => navigateImage(-1)}
                  className="motion-press flex h-12 w-12 items-center justify-center rounded-full bg-white/95"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  aria-label="Poza următoare"
                  onClick={() => navigateImage(1)}
                  className="motion-press flex h-12 w-12 items-center justify-center rounded-full bg-white/95"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </div>
            )}
          </div>
          {gallery.length > 1 && (
            <div className="scrollbar-none -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:px-1">
              {gallery.map((img, i) => (
                <button
                  key={img.url + i}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  aria-label={`Poza ${i + 1}`}
                  aria-current={i === activeIndex ? "true" : undefined}
                  className="relative h-[4.5rem] w-[4.5rem] shrink-0 overflow-hidden rounded-xl outline-2 outline-offset-2 outline-transparent aria-[current]:outline-[var(--color-primary)] sm:h-20 sm:w-20"
                  style={{ backgroundColor: aroma.tint }}
                >
                  <Image
                    src={img.url}
                    alt=""
                    fill
                    sizes="80px"
                    className="object-cover mix-blend-multiply"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-6 lg:pt-2">
          <div>
            {product.category && (
              <Link
                href={`/categorie/${product.category.slug}`}
                className="text-[15px] font-semibold text-[var(--water-top)] underline-offset-4 hover:underline"
              >
                {product.category.name}
              </Link>
            )}
            <h1 className="page-title mt-1 [overflow-wrap:anywhere]">{product.name}</h1>
            {product.weight && (
              <p className="mt-2 text-[17px] text-[var(--color-text-muted)]">
                {product.weight}
              </p>
            )}
          </div>

          <p className="flex flex-wrap items-baseline gap-x-3" aria-live="polite">
            <span
              className={`font-display text-6xl leading-none ${isDiscounted ? "text-rose-700" : ""}`}
            >
              {price > 0 ? `${formatPrice(price)} lei` : "Preț la cerere"}
            </span>
            {isDiscounted && (
              <s className="text-xl text-[var(--color-text-muted)]">
                {formatPrice(comparePrice)} lei
              </s>
            )}
          </p>

          {product.optionTypes.map((t) => (
            <div key={t.typeId} role="group" aria-label={t.typeName}>
              <p className="mb-2 text-[15px] font-bold">{t.typeName}</p>
              <div className="flex flex-wrap gap-2">
                {t.values.map((v) => {
                  const available = variants.some(
                    (x) =>
                      x.stock > 0 &&
                      x.options.some((o) => o.typeId === t.typeId && o.valueId === v.id),
                  );
                  return (
                    <button
                      key={v.id}
                      type="button"
                      aria-pressed={selected[t.typeId] === v.id}
                      onClick={() => selectValue(t.typeId, v.id)}
                      className={`chip ${available ? "" : "line-through opacity-60"}`}
                    >
                      {v.value}
                      {!available && <span className="sr-only"> (epuizat)</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <div ref={buyRef}>
            {price > 0 ? (
              <div className="flex gap-3">
                <QuantityStepper value={quantity} max={maxStock} onChange={setQuantity} />
                <button
                  type="button"
                  disabled={soldOut}
                  onClick={onAddToCart}
                  className={`${buyClass} h-14 flex-1 px-3 text-[17px]`}
                >
                  {buyLabel}
                </button>
              </div>
            ) : (
              <a href={SITE.phoneHref} className="btn btn-primary h-14 w-full text-[17px]">
                <Phone aria-hidden className="h-5 w-5" />
                Sună pentru preț: {SITE.phone}
              </a>
            )}
            {selectedVariant && maxStock > 0 && maxStock <= 5 && (
              <p className="mt-2.5 text-[15px] font-bold text-amber-800">
                {maxStock === 1 ? "Ultima bucată" : `Ultimele ${maxStock} bucăți`} în stoc
              </p>
            )}
          </div>

          <ul className="grid gap-2.5 border-t border-[var(--color-primary)]/12 pt-5 text-[15px]">
            <li className="flex gap-3">
              <Truck aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-[var(--water-top)]" />
              <span>
                Livrare {formatPrice(shipping.defaultCost)} lei, gratuită de la{" "}
                {formatPrice(shipping.freeThreshold)} lei.{" "}
                <Link href="/livrare" className="underline underline-offset-4">
                  Cum livrăm
                </Link>
              </span>
            </li>
            <li className="flex gap-3">
              <Phone aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-[var(--water-top)]" />
              <span>
                Nu știi ce să alegi? Sună-ne:{" "}
                <a href={SITE.phoneHref} className="whitespace-nowrap font-bold">
                  {SITE.phone}
                </a>
              </span>
            </li>
          </ul>
        </div>
      </div>

      {(description || behavior) && (
        <div
          className={`mt-12 grid gap-8 lg:mt-16 lg:gap-14 ${
            description && behavior ? "lg:grid-cols-[minmax(0,1.5fr)_1fr]" : ""
          }`}
        >
          {description && (
            <section>
              <h2 className="section-title mb-4">Despre produs</h2>
              {description}
            </section>
          )}
          {behavior && (
            <section className="on-water relative self-start overflow-hidden rounded-2xl bg-gradient-to-b from-[var(--water-top)] from-15% to-[var(--water-mid)] pt-14 text-white lg:sticky lg:top-36">
              <span aria-hidden className="absolute inset-x-0 top-0 h-9 bg-[var(--water-sky)]" />
              <Wave className="absolute inset-x-0 top-3 h-7 text-[var(--water-top)]" />
              <BaitDrawing
                kind={behavior.kind}
                color={aroma.strong}
                className="mx-auto w-full max-w-[19rem]"
              />
              <div className="lake-bed relative -mt-3 px-5 pb-6 pt-5">
                <h2 className="font-display text-3xl uppercase leading-none">
                  {behavior.title}
                </h2>
                <p className="mt-2 text-[16px] leading-snug text-white/90">{behavior.text}</p>
              </div>
            </section>
          )}
        </div>
      )}

      {price > 0 && !soldOut && (
        <div
          inert={!showBar}
          className={`fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 bg-white px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 transition-transform duration-300 lg:hidden ${
            showBar ? "shadow-[0_-8px_24px_rgba(1,36,59,.14)]" : "translate-y-full"
          }`}
        >
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm">{selectedVariant?.options.map((o) => o.value).join(", ") || product.name}</span>
            <span className="font-display block text-3xl leading-none">
              {formatPrice(price * quantity)} lei
            </span>
          </span>
          <button type="button" onClick={onAddToCart} className={`${buyClass} h-12 px-4`}>
            {buyLabel}
          </button>
        </div>
      )}
    </>
  );
}
