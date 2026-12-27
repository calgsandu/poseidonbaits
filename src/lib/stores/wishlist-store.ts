"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type WishlistItem = {
  productId: string;
  slug: string;
  name: string;
  categoryName: string | null;
  basePrice: number;
  priceFrom?: boolean;
  compareAtPrice: number | null;
  imageUrl: string | null;
  weight: string | null;
  isNew: boolean;
  promotionLabel: string | null;
};

type WishlistState = {
  items: WishlistItem[];
  toggle: (item: WishlistItem) => void;
  remove: (slug: string) => void;
  has: (slug: string) => boolean;
  clear: () => void;
  setItems: (items: WishlistItem[]) => void;
};

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],
      toggle: (item) =>
        set((state) => {
          const exists = state.items.some((i) => i.slug === item.slug);
          return {
            items: exists
              ? state.items.filter((i) => i.slug !== item.slug)
              : [...state.items, item],
          };
        }),
      remove: (slug) =>
        set((state) => ({ items: state.items.filter((i) => i.slug !== slug) })),
      has: (slug) => get().items.some((i) => i.slug === slug),
      clear: () => set({ items: [] }),
      setItems: (items) => set({ items }),
    }),
    {
      name: "poseidon-wishlist",
      version: 1,
    },
  ),
);

export function useWishlistCount() {
  return useWishlistStore((s) => s.items.length);
}

export function useIsWishlisted(slug: string) {
  return useWishlistStore((s) => s.items.some((i) => i.slug === slug));
}
