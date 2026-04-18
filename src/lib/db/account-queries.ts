import { desc, eq } from "drizzle-orm";
import { db } from "./index";
import { addresses, orders } from "./schema";

export type DefaultAddressRecord = {
  id: string;
  fullName: string;
  phone: string;
  street: string;
  city: string;
  region: string | null;
  postalCode: string | null;
  country: string;
  isDefault: boolean;
  updatedAt: Date;
};

export async function getDefaultAddressForUser(userId: string) {
  const [defaultAddress] = await db
    .select({
      id: addresses.id,
      fullName: addresses.fullName,
      phone: addresses.phone,
      street: addresses.street,
      city: addresses.city,
      region: addresses.region,
      postalCode: addresses.postalCode,
      country: addresses.country,
      isDefault: addresses.isDefault,
      updatedAt: addresses.updatedAt,
    })
    .from(addresses)
    .where(eq(addresses.userId, userId))
    .orderBy(desc(addresses.isDefault), desc(addresses.updatedAt))
    .limit(1);

  return defaultAddress ?? null;
}

export type AccountOrderSummary = {
  id: string;
  orderNumber: string;
  status:
    | "pending"
    | "confirmed"
    | "processing"
    | "shipped"
    | "delivered"
    | "cancelled"
    | "refunded";
  total: string;
  currency: string;
  createdAt: Date;
};

export async function getOrdersForUser(userId: string) {
  return db
    .select({
      id: orders.id,
      orderNumber: orders.orderNumber,
      status: orders.status,
      total: orders.total,
      currency: orders.currency,
      createdAt: orders.createdAt,
    })
    .from(orders)
    .where(eq(orders.userId, userId))
    .orderBy(desc(orders.createdAt));
}
