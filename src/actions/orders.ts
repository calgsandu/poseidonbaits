"use server";

import { randomBytes, randomInt } from "crypto";
import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import { z } from "zod";
import { db, withTransaction } from "@/lib/db";
import { getShippingRates } from "@/lib/db/queries";
import {
  addresses,
  orderItems,
  orderStatusHistory,
  orders,
  productVariantOptions,
  productVariants,
  products,
  variantOptionTypes,
  variantOptionValues,
} from "@/lib/db/schema";
import { getCurrentUserWithProfile } from "@/lib/auth/helpers";
import { requireRateLimit } from "@/lib/rate-limit";
import { getUnitPrice } from "@/lib/cart";
import { getShippingCost } from "@/lib/shipping";
import {
  sendAdminOrderNotification,
  sendOrderConfirmationEmail,
} from "@/lib/email/send";
import type { OrderEmailProps } from "@/lib/email/templates/order-confirmation";

const cartItemSchema = z.object({
  productId: z
    .string()
    .uuid("Coșul conține un produs invalid sau expirat. Adaugă produsul din nou."),
  variantId: z
    .string()
    .uuid("Coșul conține o variantă invalidă sau expirată. Adaugă produsul din nou.")
    .nullable(),
  quantity: z.number().int().positive().max(99),
});

const placeOrderSchema = z.object({
  email: z.string().trim().email("Email invalid").max(255),
  fullName: z.string().trim().min(2, "Nume prea scurt").max(255),
  phone: z.string().trim().min(6, "Telefon invalid").max(20),
  street: z.string().trim().min(3, "Adresa este obligatorie").max(500),
  city: z.string().trim().min(2, "Oraș obligatoriu").max(100),
  region: z.string().trim().max(100).optional().nullable(),
  postalCode: z.string().trim().max(20).optional().nullable(),
  country: z.string().trim().min(2).max(100).default("Moldova"),
  notes: z.string().trim().max(1000).optional().nullable(),
  saveAddress: z.boolean().optional().default(false),
  items: z.array(cartItemSchema).min(1, "Coșul este gol").max(100),
  // What the customer saw. Only compared with the real prices, never charged.
  shownSubtotal: z.number(),
  shownShipping: z.object({
    defaultCost: z.number(),
    freeThreshold: z.number(),
  }),
});

export type PlaceOrderInput = z.infer<typeof placeOrderSchema>;
export type PlaceOrderResult =
  | { ok: true; orderNumber: string; accessToken: string }
  | { ok: false; error: string };

function generateOrderNumber(): string {
  const year = new Date().getFullYear();
  const suffix = `${Date.now().toString(36)}${randomInt(0, 36 ** 2)
    .toString(36)
    .padStart(2, "0")}`.toUpperCase();
  return `PB-${year}-${suffix}`;
}

function generateOrderAccessToken(): string {
  return randomBytes(32).toString("base64url");
}

export async function placeOrder(
  raw: PlaceOrderInput,
): Promise<PlaceOrderResult> {
  const parsed = placeOrderSchema.safeParse(raw);
  if (!parsed.success) {
    const cartIdIssue = parsed.error.issues.find((issue) => {
      const path = issue.path.join(".");
      return path.endsWith("productId") || path.endsWith("variantId");
    });
    if (cartIdIssue) {
      return { ok: false, error: cartIdIssue.message };
    }

    const first = parsed.error.issues[0];
    return { ok: false, error: first?.message ?? "Date invalide" };
  }
  const input = parsed.data;

  const currentUser = await getCurrentUserWithProfile();
  const userId = currentUser?.session.user.id ?? null;
  const identifier = userId ? `user:${userId}` : undefined;
  // Orders reserve stock without payment, so also cap how many fit in an hour.
  for (const bucket of ["checkout", "checkoutHourly"] as const) {
    const limit = await requireRateLimit(bucket, { identifier });
    if (!limit.success) return { ok: false, error: limit.message };
  }

  const variantIds = input.items
    .map((i) => i.variantId)
    .filter((v): v is string => !!v);
  const productIds = input.items.map((i) => i.productId);

  const variantRows = variantIds.length
    ? await db
        .select({
          id: productVariants.id,
          productId: productVariants.productId,
          price: productVariants.price,
          stock: productVariants.stock,
          isActive: productVariants.isActive,
        })
        .from(productVariants)
        .where(inArray(productVariants.id, variantIds))
    : [];

  const productRows = await db
    .select({
      id: products.id,
      name: products.name,
      basePrice: products.basePrice,
      weight: products.weight,
      isActive: products.isActive,
    })
    .from(products)
    .where(inArray(products.id, productIds));

  // Products sold by variant can't be ordered without one: the stock is there.
  const variantProductRows = await db
    .selectDistinct({ productId: productVariants.productId })
    .from(productVariants)
    .where(
      and(
        inArray(productVariants.productId, productIds),
        eq(productVariants.isActive, true),
      ),
    );
  const soldByVariant = new Set(variantProductRows.map((v) => v.productId));

  // What was bought is written from the database. A label sent by the browser
  // could say "3 kg" on a line charged as "0.8 kg".
  const optionRows = variantIds.length
    ? await db
        .select({
          variantId: productVariantOptions.variantId,
          typeName: variantOptionTypes.name,
          value: variantOptionValues.value,
        })
        .from(productVariantOptions)
        .innerJoin(
          variantOptionTypes,
          eq(variantOptionTypes.id, productVariantOptions.optionTypeId),
        )
        .innerJoin(
          variantOptionValues,
          eq(variantOptionValues.id, productVariantOptions.optionValueId),
        )
        .where(inArray(productVariantOptions.variantId, variantIds))
        .orderBy(asc(productVariantOptions.id))
    : [];

  const variantById = new Map(variantRows.map((v) => [v.id, v]));
  const productById = new Map(productRows.map((p) => [p.id, p]));

  let subtotal = 0;
  const resolved: Array<{
    productId: string;
    variantId: string | null;
    productName: string;
    variantInfo: { label: string } | null;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
  }> = [];

  for (const item of input.items) {
    const product = productById.get(item.productId);
    if (!product || !product.isActive) {
      return { ok: false, error: "Unul din produse nu mai este disponibil." };
    }

    let unitPrice: number;
    if (item.variantId) {
      const variant = variantById.get(item.variantId);
      if (!variant || !variant.isActive || variant.productId !== item.productId) {
        return {
          ok: false,
          error: `Varianta selectată pentru ${product.name} nu este disponibilă.`,
        };
      }
      if (variant.stock < item.quantity) {
        return {
          ok: false,
          error: `Stoc insuficient pentru ${product.name}.`,
        };
      }
      unitPrice = getUnitPrice(
        Number(product.basePrice),
        Number(variant.price),
      );
    } else if (soldByVariant.has(product.id)) {
      return {
        ok: false,
        error: `Alege varianta pentru ${product.name}: deschide produsul din coș și adaugă-l din nou.`,
      };
    } else {
      unitPrice = Number(product.basePrice);
    }

    if (unitPrice <= 0) {
      return {
        ok: false,
        error: `${product.name} are preț la cerere. Sună-ne pentru a-l comanda.`,
      };
    }

    const label = item.variantId
      ? optionRows
          .filter((o) => o.variantId === item.variantId)
          .map((o) => `${o.typeName}: ${o.value}`)
          .join(", ")
      : product.weight;

    const totalPrice = unitPrice * item.quantity;
    subtotal += totalPrice;

    resolved.push({
      productId: item.productId,
      variantId: item.variantId,
      productName: product.name,
      variantInfo: label ? { label } : null,
      quantity: item.quantity,
      unitPrice,
      totalPrice,
    });
  }

  // Same lock order in every checkout, so two orders can't deadlock on stock.
  resolved.sort((a, b) => (a.variantId ?? "").localeCompare(b.variantId ?? ""));

  if (subtotal.toFixed(2) !== input.shownSubtotal.toFixed(2)) {
    return {
      ok: false,
      error:
        "Prețurile s-au schimbat între timp. Verifică totalul și trimite din nou comanda.",
    };
  }

  const shipping = await getShippingRates();
  if (
    shipping.defaultCost !== input.shownShipping.defaultCost ||
    shipping.freeThreshold !== input.shownShipping.freeThreshold
  ) {
    return {
      ok: false,
      error:
        "Costul livrării s-a schimbat între timp. Verifică totalul și trimite din nou comanda.",
    };
  }
  const shippingCost = getShippingCost(subtotal, shipping);
  const total = subtotal + shippingCost;

  const orderNumber = generateOrderNumber();
  const publicAccessToken = generateOrderAccessToken();

  let inserted: {
    id: string;
    orderNumber: string;
    publicAccessToken: string;
  };

  try {
    inserted = await withTransaction(async (tx) => {
      const [order] = await tx
        .insert(orders)
        .values({
          orderNumber,
          publicAccessToken,
          userId,
          guestEmail: userId ? null : input.email,
          status: "pending",
          subtotal: subtotal.toFixed(2),
          shippingCost: shippingCost.toFixed(2),
          discountAmount: "0",
          total: total.toFixed(2),
          currency: "MDL",
          shippingName: input.fullName,
          shippingPhone: input.phone,
          shippingStreet: input.street,
          shippingCity: input.city,
          shippingRegion: input.region ?? null,
          shippingPostalCode: input.postalCode ?? null,
          shippingCountry: input.country,
          notes: input.notes ?? null,
        })
        .returning({
          id: orders.id,
          orderNumber: orders.orderNumber,
          publicAccessToken: orders.publicAccessToken,
        });

      if (!order) {
        throw new Error("ORDER_INSERT_FAILED");
      }

      await tx.insert(orderItems).values(
        resolved.map((r) => ({
          orderId: order.id,
          productId: r.productId,
          variantId: r.variantId,
          productName: r.productName,
          variantInfo: r.variantInfo,
          quantity: r.quantity,
          unitPrice: r.unitPrice.toFixed(2),
          totalPrice: r.totalPrice.toFixed(2),
        })),
      );

      for (const r of resolved) {
        if (!r.variantId) continue;
        const [updatedVariant] = await tx
          .update(productVariants)
          .set({
            stock: sql`${productVariants.stock} - ${r.quantity}`,
            updatedAt: new Date(),
          })
          .where(
            and(
              eq(productVariants.id, r.variantId),
              sql`${productVariants.stock} >= ${r.quantity}`,
            ),
          )
          .returning({ id: productVariants.id });

        if (!updatedVariant) {
          throw new Error("STOCK_CHANGED");
        }
      }

      await tx.insert(orderStatusHistory).values({
        orderId: order.id,
        oldStatus: null,
        newStatus: "pending",
        changedBy: userId,
        note: "Comandă plasată",
      });

      return order;
    });
  } catch (error) {
    if (error instanceof Error && error.message === "STOCK_CHANGED") {
      return {
        ok: false,
        error: "Stocul s-a modificat între timp. Verifică produsele din coș.",
      };
    }

    console.error("Order placement failed", error);
    return { ok: false, error: "Nu am putut salva comanda. Încearcă din nou." };
  }

  if (userId && input.saveAddress) {
    try {
      await saveShippingAddressForUser(userId, input);
    } catch (error) {
      console.error("Saving checkout address failed", error);
    }
  }

  const emailProps: OrderEmailProps = {
    orderNumber: inserted.orderNumber,
    accessToken: inserted.publicAccessToken,
    customerName: input.fullName,
    customerEmail: input.email,
    items: resolved.map((r) => ({
      name: r.productName,
      variantLabel: r.variantInfo?.label ?? null,
      quantity: r.quantity,
      unitPrice: r.unitPrice,
      totalPrice: r.totalPrice,
    })),
    subtotal,
    shippingCost,
    total,
    currency: "MDL",
    shipping: {
      fullName: input.fullName,
      phone: input.phone,
      street: input.street,
      city: input.city,
      region: input.region ?? null,
      postalCode: input.postalCode ?? null,
      country: input.country,
    },
    notes: input.notes ?? null,
  };

  // Anyone can type any address at checkout: don't let it be used to spam one.
  const emailLimit = await requireRateLimit("emailTo", {
    identifier: `email:${input.email.toLowerCase()}`,
  });

  await Promise.allSettled([
    ...(emailLimit.success
      ? [sendOrderConfirmationEmail(input.email, emailProps)]
      : []),
    sendAdminOrderNotification(emailProps),
  ]);

  return {
    ok: true,
    orderNumber: inserted.orderNumber,
    accessToken: inserted.publicAccessToken,
  };
}

async function saveShippingAddressForUser(
  userId: string,
  input: PlaceOrderInput,
) {
  const normalized = {
    fullName: input.fullName,
    phone: input.phone,
    street: input.street,
    city: input.city,
    region: input.region ?? null,
    postalCode: input.postalCode ?? null,
    country: input.country,
  };

  const [existingDefault] = await db
    .select({
      id: addresses.id,
      label: addresses.label,
      fullName: addresses.fullName,
      phone: addresses.phone,
      street: addresses.street,
      city: addresses.city,
      region: addresses.region,
      postalCode: addresses.postalCode,
      country: addresses.country,
    })
    .from(addresses)
    .where(eq(addresses.userId, userId))
    .orderBy(desc(addresses.isDefault), desc(addresses.updatedAt))
    .limit(1);

  const matchesExisting =
    existingDefault &&
    existingDefault.fullName === normalized.fullName &&
    existingDefault.phone === normalized.phone &&
    existingDefault.street === normalized.street &&
    existingDefault.city === normalized.city &&
    (existingDefault.region ?? null) === normalized.region &&
    (existingDefault.postalCode ?? null) === normalized.postalCode &&
    existingDefault.country === normalized.country;

  if (matchesExisting) return;

  await db
    .update(addresses)
    .set({ isDefault: false, updatedAt: new Date() })
    .where(eq(addresses.userId, userId));

  if (existingDefault) {
    await db
      .update(addresses)
      .set({
        label: existingDefault.label ?? "Adresa principală",
        ...normalized,
        isDefault: true,
        updatedAt: new Date(),
      })
      .where(eq(addresses.id, existingDefault.id));
  } else {
    await db.insert(addresses).values({
      userId,
      label: "Adresa principală",
      ...normalized,
      isDefault: true,
    });
  }
}
