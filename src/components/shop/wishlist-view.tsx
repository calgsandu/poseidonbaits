"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { ProductCard, type ProductCardData } from "@/components/shop/product-card";
import { ProductGridSkeleton } from "@/components/shop/skeletons";
import { useWishlistStore } from "@/lib/stores/wishlist-store";
import { useHydrated } from "@/lib/stores/use-hydrated";

export function WishlistView() {
  const hydrated = useHydrated();
  const items = useWishlistStore((s) => s.items);
  const clear = useWishlistStore((s) => s.clear);

  if (!hydrated) {
    return (
      <div>
        <div className="mb-5 h-4 w-32 animate-pulse rounded bg-[color:color-mix(in_srgb,var(--color-primary)_8%,transparent)]" />
        <ProductGridSkeleton count={6} />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-black/10 bg-white py-16 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--color-surface)] text-[var(--color-primary)]">
          <Heart className="h-7 w-7" />
        </div>
        <p className="font-display text-xl uppercase tracking-wide">
          Nu ai produse favorite
        </p>
        <p className="max-w-sm text-sm text-[var(--color-text-muted)]">
          Salvează produsele care îți plac apăsând pe inimioară și le găsești aici.
        </p>
        <Link
          href="/magazin"
          className="mt-2 inline-flex h-11 items-center justify-center rounded-full bg-[var(--color-primary)] px-6 text-sm font-bold uppercase tracking-wider text-white! transition hover:bg-[var(--color-primary-hover)] hover:text-white visited:text-white focus-visible:text-white"
        >
          Vezi produsele
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <p className="text-sm text-[var(--color-text-muted)]">
          {items.length} {items.length === 1 ? "produs" : "produse"} salvate
        </p>
        <button
          type="button"
          onClick={clear}
          className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] transition hover:text-rose-500"
        >
          Golește lista
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 lg:gap-5 xl:grid-cols-4">
        {items.map((item) => {
          const card: ProductCardData = {
            id: item.productId,
            slug: item.slug,
            name: item.name,
            category: item.categoryName ?? "",
            variantInfo: item.weight ?? undefined,
            price: item.basePrice,
            compareAtPrice: item.compareAtPrice ?? undefined,
            image: item.imageUrl ?? "/backgroundcategorii.png",
            isNew: item.isNew,
            discountLabel: item.promotionLabel ?? undefined,
            weight: item.weight ?? undefined,
          };
          return <ProductCard key={item.slug} product={card} />;
        })}
      </div>
    </div>
  );
}
