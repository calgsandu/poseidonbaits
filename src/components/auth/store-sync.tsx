"use client";

import { useEffect, useRef } from "react";
import { authClient } from "@/lib/auth/client";
import { useCartStore, type CartItem } from "@/lib/stores/cart-store";
import {
  useWishlistStore,
  type WishlistItem,
} from "@/lib/stores/wishlist-store";
import { getServerCart, syncCart } from "@/actions/cart";
import { getServerWishlist, syncWishlist } from "@/actions/wishlist";

const PUSH_DEBOUNCE_MS = 600;

function mergeWishlist(
  local: WishlistItem[],
  server: WishlistItem[],
): WishlistItem[] {
  const byId = new Map<string, WishlistItem>();
  for (const item of server) byId.set(item.productId, item);
  for (const item of local) byId.set(item.productId, item);
  return Array.from(byId.values());
}

function waitForPersistHydration(
  store: { persist: { hasHydrated: () => boolean; onFinishHydration: (cb: () => void) => () => void } },
): Promise<void> {
  return new Promise((resolve) => {
    if (store.persist.hasHydrated()) {
      resolve();
      return;
    }
    const unsub = store.persist.onFinishHydration(() => {
      unsub();
      resolve();
    });
  });
}

export function StoreSync() {
  const { data: session, isPending } = authClient.useSession();
  const userId = session?.user?.id ?? null;
  const activeUserIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (isPending) return;

    if (!userId) {
      activeUserIdRef.current = null;
      return;
    }

    if (activeUserIdRef.current === userId) return;
    activeUserIdRef.current = userId;

    let cancelled = false;
    let bootstrapped = false;
    let wishlistTimer: ReturnType<typeof setTimeout> | null = null;
    let cartTimer: ReturnType<typeof setTimeout> | null = null;
    let unsubWishlist: (() => void) | null = null;
    let unsubCart: (() => void) | null = null;

    (async () => {
      await Promise.all([
        waitForPersistHydration(useWishlistStore),
        waitForPersistHydration(useCartStore),
      ]);

      if (cancelled) return;

      const localWishlist = useWishlistStore.getState().items;
      const localCart = useCartStore.getState().items;

      const [serverWishlist, serverCart] = await Promise.all([
        getServerWishlist(),
        getServerCart(),
      ]);

      if (cancelled) return;

      const mergedWishlist = mergeWishlist(localWishlist, serverWishlist);
      const wishlistDiffers =
        mergedWishlist.length !== serverWishlist.length ||
        mergedWishlist.some(
          (i) => !serverWishlist.find((s) => s.productId === i.productId),
        );
      useWishlistStore.getState().setItems(mergedWishlist);
      if (wishlistDiffers) {
        void syncWishlist(mergedWishlist);
      }

      let nextCart: CartItem[];
      if (serverCart.length > 0) {
        nextCart = serverCart;
      } else if (localCart.length > 0) {
        nextCart = localCart;
        void syncCart(localCart);
      } else {
        nextCart = [];
      }
      useCartStore.getState().setItems(nextCart);

      bootstrapped = true;

      unsubWishlist = useWishlistStore.subscribe((state, prev) => {
        if (!bootstrapped) return;
        if (state.items === prev.items) return;
        if (wishlistTimer) clearTimeout(wishlistTimer);
        const payload = state.items;
        wishlistTimer = setTimeout(() => {
          void syncWishlist(payload);
        }, PUSH_DEBOUNCE_MS);
      });

      unsubCart = useCartStore.subscribe((state, prev) => {
        if (!bootstrapped) return;
        if (state.items === prev.items) return;
        if (cartTimer) clearTimeout(cartTimer);
        const payload = state.items;
        cartTimer = setTimeout(() => {
          void syncCart(payload);
        }, PUSH_DEBOUNCE_MS);
      });
    })();

    return () => {
      cancelled = true;
      if (unsubWishlist) unsubWishlist();
      if (unsubCart) unsubCart();
      if (wishlistTimer) clearTimeout(wishlistTimer);
      if (cartTimer) clearTimeout(cartTimer);
    };
  }, [isPending, userId]);

  return null;
}
