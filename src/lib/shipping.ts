import { SHIPPING } from "@/lib/constants";

export type ShippingRates = { defaultCost: number; freeThreshold: number };

/** site_settings keys the admin edits. */
export const SHIPPING_SETTING_KEYS = {
  defaultCost: "shipping_cost_default",
  freeThreshold: "free_shipping_threshold",
} as const;

export function isShippingSetting(key: string): boolean {
  return Object.values<string>(SHIPPING_SETTING_KEYS).includes(key);
}

/** Null when the value is not a usable price. Number("") is 0, so check it first. */
export function parseShippingAmount(value: string | undefined): number | null {
  const amount = value?.trim() ? Number(value) : NaN;
  return Number.isFinite(amount) && amount >= 0 ? amount : null;
}

/** Missing or invalid settings fall back to the SHIPPING constants. */
export function toShippingRates(
  rows: { key: string; value: string }[],
): ShippingRates {
  const amount = (key: string) =>
    parseShippingAmount(rows.find((row) => row.key === key)?.value);
  return {
    defaultCost: amount(SHIPPING_SETTING_KEYS.defaultCost) ?? SHIPPING.defaultCost,
    freeThreshold:
      amount(SHIPPING_SETTING_KEYS.freeThreshold) ?? SHIPPING.freeThreshold,
  };
}

/** The one formula for cart, checkout and the stored order. */
export function getShippingCost(subtotal: number, rates: ShippingRates): number {
  return subtotal >= rates.freeThreshold ? 0 : rates.defaultCost;
}
