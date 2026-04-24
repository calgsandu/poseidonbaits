"use client";

import { useEffect, useState } from "react";
import { useCartStore } from "./cart-store";

const FLASH_DURATION_MS = 5000;

export function useCartFlash() {
  const [activeSince, setActiveSince] = useState<number>(0);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;

    const unsub = useCartStore.subscribe((state, prev) => {
      if (state.lastAddedAt && state.lastAddedAt !== prev.lastAddedAt) {
        setActiveSince(state.lastAddedAt);
        if (timer) clearTimeout(timer);
        timer = setTimeout(() => setActiveSince(0), FLASH_DURATION_MS);
      }
    });

    return () => {
      unsub();
      if (timer) clearTimeout(timer);
    };
  }, []);

  return activeSince !== 0;
}
