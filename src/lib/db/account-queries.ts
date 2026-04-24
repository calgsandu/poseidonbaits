import { desc, eq, inArray } from "drizzle-orm";
import { db } from "./index";
import { addresses, orderItems, orders, productImages } from "./schema";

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

export type AccountOrderItem = {
  id: string;
  orderId: string;
  productName: string;
  quantity: number;
  unitPrice: string;
  totalPrice: string;
  variantInfo: string | null;
  imageUrl: string | null;
};

export type AccountOrderWithItems = {
  id: string;
  orderNumber: string;
  status: AccountOrderSummary["status"];
  total: string;
  currency: string;
  createdAt: Date;
  items: AccountOrderItem[];
};

export async function getOrdersForUser(
  userId: string,
): Promise<AccountOrderWithItems[]> {
  const rows = await db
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

  if (rows.length === 0) return [];

  const orderIds = rows.map((r) => r.id);
  const itemRows = await db
    .select({
      id: orderItems.id,
      orderId: orderItems.orderId,
      productId: orderItems.productId,
      productName: orderItems.productName,
      quantity: orderItems.quantity,
      unitPrice: orderItems.unitPrice,
      totalPrice: orderItems.totalPrice,
      variantInfo: orderItems.variantInfo,
    })
    .from(orderItems)
    .where(inArray(orderItems.orderId, orderIds));

  const productIds = Array.from(
    new Set(
      itemRows
        .map((i) => i.productId)
        .filter((id): id is string => typeof id === "string"),
    ),
  );

  const imageByProduct = new Map<string, string>();
  if (productIds.length > 0) {
    const imgs = await db
      .select({
        productId: productImages.productId,
        url: productImages.url,
        isPrimary: productImages.isPrimary,
        sortOrder: productImages.sortOrder,
      })
      .from(productImages)
      .where(inArray(productImages.productId, productIds));

    const sorted = [...imgs].sort((a, b) => {
      if (a.isPrimary !== b.isPrimary) return a.isPrimary ? -1 : 1;
      return (a.sortOrder ?? 0) - (b.sortOrder ?? 0);
    });
    for (const img of sorted) {
      if (!imageByProduct.has(img.productId)) {
        imageByProduct.set(img.productId, img.url);
      }
    }
  }

  const itemsByOrder = new Map<string, AccountOrderItem[]>();
  for (const i of itemRows) {
    const info = i.variantInfo;
    let variantLabel: string | null = null;
    if (info && typeof info === "object" && !Array.isArray(info)) {
      const parts: string[] = [];
      for (const [k, v] of Object.entries(info as Record<string, unknown>)) {
        if (v === null || v === undefined) continue;
        parts.push(`${k}: ${String(v)}`);
      }
      if (parts.length > 0) variantLabel = parts.join(" · ");
    } else if (typeof info === "string") {
      variantLabel = info;
    }

    const entry: AccountOrderItem = {
      id: i.id,
      orderId: i.orderId,
      productName: i.productName,
      quantity: i.quantity,
      unitPrice: i.unitPrice,
      totalPrice: i.totalPrice,
      variantInfo: variantLabel,
      imageUrl: i.productId ? imageByProduct.get(i.productId) ?? null : null,
    };
    const list = itemsByOrder.get(i.orderId);
    if (list) list.push(entry);
    else itemsByOrder.set(i.orderId, [entry]);
  }

  return rows.map((r) => ({
    ...r,
    items: itemsByOrder.get(r.id) ?? [],
  }));
}
