/** Text for `order_items.variant_info`, which new orders store as { label }. */
export function formatVariantInfo(info: unknown): string | null {
  if (typeof info === "string") return info || null;
  if (!info || typeof info !== "object" || Array.isArray(info)) return null;
  const parts = Object.entries(info)
    .filter(([, value]) => value !== null && value !== undefined)
    .map(([key, value]) =>
      key === "label" ? String(value) : `${key}: ${String(value)}`,
    );
  return parts.join(", ") || null;
}
