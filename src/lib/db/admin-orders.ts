import { desc, eq, sql, type SQL } from "drizzle-orm";
import { db } from "@/lib/db";
import { neonAuthUsers, orderItems, orders } from "@/lib/db/schema";

/** Orders for the admin lists, newest first. */
export function getAdminOrders({
  where,
  limit,
  offset = 0,
}: {
  where?: SQL;
  limit: number;
  offset?: number;
}) {
  return db
    .select({
      id: orders.id,
      orderNumber: orders.orderNumber,
      status: orders.status,
      total: orders.total,
      customer: orders.shippingName,
      phone: orders.shippingPhone,
      city: orders.shippingCity,
      email: sql<string | null>`coalesce(${neonAuthUsers.email}, ${orders.guestEmail})`,
      createdAt: orders.createdAt,
      pieces: sql<number>`coalesce((select sum(${orderItems.quantity}) from ${orderItems} where ${orderItems.orderId} = ${orders.id}), 0)::int`,
    })
    .from(orders)
    .leftJoin(neonAuthUsers, eq(orders.userId, neonAuthUsers.id))
    .where(where)
    .orderBy(desc(orders.createdAt))
    .limit(limit)
    .offset(offset);
}

export type AdminOrder = Awaited<ReturnType<typeof getAdminOrders>>[number];
