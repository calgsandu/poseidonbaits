"use client";

import { useEffect } from "react";
import { refreshCart } from "@/actions/cart";
import { mergeFreshItems } from "@/lib/cart";
import { useCartStore } from "@/lib/stores/cart-store";

/** On failure the cart stays as it is: placeOrder checks the prices anyway. */
export async function refreshCartStore() {
  const sent = useCartStore.getState().items;
  if (sent.length === 0) return;
  const fresh = await refreshCart(sent).catch(() => null);
  if (!fresh) return;
  useCartStore.setState((state) => ({
    items: mergeFreshItems(state.items, sent, fresh),
  }));
}

/** Loads current prices, photos and stock wherever the cart is shown. */
export function useFreshCart() {
  useEffect(() => {
    void refreshCartStore();
  }, []);
}
