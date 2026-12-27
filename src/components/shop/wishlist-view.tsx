"use client";

import Link from "next/link";
import { ProductCard } from "@/components/shop/product-card";
import { toCardData } from "@/lib/product-card-data";
import { EmptyState } from "@/components/ui/page-header";
import { ProductGridSkeleton } from "@/components/shop/skeletons";
import { useWishlistStore } from "@/lib/stores/wishlist-store";
import { useHydrated } from "@/lib/stores/use-hydrated";

export function WishlistView() {
  const hydrated = useHydrated();
  const items = useWishlistStore((s) => s.items);
  const clear = useWishlistStore((s) => s.clear);

  if (!hydrated) return <ProductGridSkeleton count={4} />;

  if (items.length === 0) {
    return (
      <EmptyState
        title="Încă nu ai favorite"
        action={
          <Link href="/magazin" className="btn btn-primary">
            Vezi magazinul
          </Link>
        }
      >
        Apasă pe inima de pe un produs și îl găsești aici data viitoare.
      </EmptyState>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-4">
        {items.map((item) => (
          <ProductCard
            key={item.slug}
            product={toCardData({ ...item, id: item.productId })}
          />
        ))}
      </div>
      <button type="button" onClick={clear} className="btn btn-line mt-10">
        Golește lista
      </button>
    </>
  );
}
