type CartLine = { key: string; quantity: number; maxStock: number };

/** The one price formula for the product page, the cart and the stored order. */
export function getUnitPrice(
  basePrice: number,
  variantPrice: number | null,
): number {
  return variantPrice !== null && variantPrice > 0 ? variantPrice : basePrice;
}

/**
 * Puts current product data on the saved cart lines. `fresh[i]` replaces
 * `sent[i]`; null means it is no longer sold. The customer may have edited the
 * cart while `sent` was being refreshed, so quantities and lines added
 * meanwhile come from `current`. Two lines that end up with the same key
 * become one.
 */
export function mergeFreshItems<T extends CartLine>(
  current: T[],
  sent: T[],
  fresh: (T | null)[],
): T[] {
  const freshByOldKey = new Map(sent.map((item, i) => [item.key, fresh[i]]));
  const merged = new Map<string, T>();

  for (const item of current) {
    const update = freshByOldKey.has(item.key)
      ? freshByOldKey.get(item.key)
      : item;
    if (!update) continue;
    const quantity = item.quantity + (merged.get(update.key)?.quantity ?? 0);
    merged.set(update.key, {
      ...update,
      // Sold out (0) keeps the quantity: checkout names the product.
      quantity: Math.min(quantity, update.maxStock || quantity),
    });
  }

  return Array.from(merged.values());
}
