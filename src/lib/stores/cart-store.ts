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
  /** The product is sold only by variant and none was chosen. */
  needsVariant?: boolean;
};

type CartState = {
  items: CartItem[];
  lastAddedAt: number;
  lastAddedKey: string | null;
  addItem: (item: Omit<CartItem, "key" | "quantity"> & { quantity?: number }) => void;
  removeItem: (key: string) => void;
  setQuantity: (key: string, quantity: number) => void;
  clear: () => void;
  setItems: (items: CartItem[]) => void;
};

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isValidUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_RE.test(value);
}

function sanitizeCartItem(value: unknown): CartItem | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const item = value as Partial<CartItem>;
  if (
    !isValidUuid(item.productId) ||
    (item.variantId !== null && item.variantId !== undefined && !isValidUuid(item.variantId)) ||
    typeof item.key !== "string" ||
    typeof item.slug !== "string" ||
    typeof item.name !== "string" ||
    typeof item.unitPrice !== "number" ||
    typeof item.quantity !== "number" ||
    typeof item.maxStock !== "number"
  ) {
    return null;
  }

  return {
    key: item.key,
    productId: item.productId,
    variantId: item.variantId ?? null,
    slug: item.slug,
    name: item.name,
    categoryName: typeof item.categoryName === "string" ? item.categoryName : null,
    unitPrice: item.unitPrice,
    compareAtPrice:
      typeof item.compareAtPrice === "number" ? item.compareAtPrice : null,
    imageUrl: typeof item.imageUrl === "string" ? item.imageUrl : null,
    weight: typeof item.weight === "string" ? item.weight : null,
    optionsLabel: typeof item.optionsLabel === "string" ? item.optionsLabel : null,
    quantity: Math.max(1, Math.floor(item.quantity)),
    maxStock: Math.max(0, Math.floor(item.maxStock)),
  };
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      lastAddedAt: 0,
      lastAddedKey: null,
      addItem: (input) => {
        if (
          !isValidUuid(input.productId) ||
          (input.variantId !== null && !isValidUuid(input.variantId))
        ) {
          return;
        }

        const key = `${input.productId}:${input.variantId ?? "base"}`;
        const qty = input.quantity ?? 1;
        set((state) => {
          const existing = state.items.find((i) => i.key === key);
          if (existing) {
            return {
              lastAddedAt: Date.now(),
              lastAddedKey: key,
              items: state.items.map((i) =>
                i.key === key
                  ? {
                      ...i,
                      ...input,
                      quantity: Math.min(input.maxStock || 999, i.quantity + qty),
                    }
                  : i,
              ),
            };
          }
          return {
            lastAddedAt: Date.now(),
            lastAddedKey: key,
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
      setItems: (items) => set({ items }),
    }),
    {
      name: "poseidon-cart",
      version: 2,
      partialize: (state) => ({ items: state.items }),
      migrate: (persistedState) => {
        const state = persistedState as { items?: unknown[] } | undefined;
        const items = Array.isArray(state?.items)
          ? state.items
              .map(sanitizeCartItem)
              .filter((item): item is CartItem => item !== null)
          : [];

        return { items };
      },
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

export function useCartLastAddedAt() {
  return useCartStore((s) => s.lastAddedAt);
}
