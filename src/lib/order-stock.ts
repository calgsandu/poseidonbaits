import type { orderStatusEnum } from "@/lib/db/schema";

export type OrderStatus = (typeof orderStatusEnum.enumValues)[number];

const holdsStock = (status: OrderStatus) =>
  status !== "cancelled" && status !== "refunded";

/**
 * Stock is taken when the order is placed. 1 = put it back, -1 = take it
 * again (a cancelled order was reopened), 0 = leave it.
 */
export function getStockChange(from: OrderStatus, to: OrderStatus): 1 | 0 | -1 {
  if (holdsStock(from) === holdsStock(to)) return 0;
  return holdsStock(from) ? 1 : -1;
}
