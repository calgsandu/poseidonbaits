"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartItem = {
  key: string;
  productId: string;
  variantId: string | null;
  slug: string;
  name: string;
  categoryName: string | null;
  unitPrice: number;
  compareAtPrice: number | null;
  imageUrl: string | null;
  weight: string | null;
  optionsLabel: string | null;
  quantity: number;
  maxStock: number;
};

type CartState = {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "key" | "quantity"> & { quantity?: number }) => void;
  removeItem: (key: string) => void;
  setQuantity: (key: string, quantity: number) => void;
  clear: () => void;
};

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      addItem: (input) => {
        const key = `${input.productId}:${input.variantId ?? "base"}`;
        const qty = input.quantity ?? 1;
        set((state) => {
          const existing = state.items.find((i) => i.key === key);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.key === key
                  ? {
                      ...i,
                      quantity: Math.min(i.maxStock || 999, i.quantity + qty),
                    }
                  : i,
              ),
            };
          }
          return {
            items: [
              ...state.items,
              {
                key,
                productId: input.productId,
                variantId: input.variantId,
                slug: input.slug,
                name: input.name,
                categoryName: input.categoryName,
                unitPrice: input.unitPrice,
                compareAtPrice: input.compareAtPrice,
                imageUrl: input.imageUrl,
                weight: input.weight,
                optionsLabel: input.optionsLabel,
                quantity: qty,
                maxStock: input.maxStock,
              },
            ],
          };
        });
      },
      removeItem: (key) =>
        set((state) => ({ items: state.items.filter((i) => i.key !== key) })),
      setQuantity: (key, quantity) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.key === key
              ? {
                  ...i,
                  quantity: Math.max(
                    1,
                    Math.min(i.maxStock || 999, quantity),
                  ),
                }
              : i,
          ),
        })),
      clear: () => set({ items: [] }),
    }),
    {
      name: "poseidon-cart",
      version: 1,
    },
  ),
);

export function useCartCount() {
  return useCartStore((s) => s.items.reduce((sum, i) => sum + i.quantity, 0));
}

export function useCartSubtotal() {
  return useCartStore((s) =>
    s.items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0),
  );
}
