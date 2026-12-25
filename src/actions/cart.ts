"use server";

import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { mergeFreshItems } from "@/lib/cart";
import { refreshCartItems } from "@/lib/db/cart";
import { cartItems } from "@/lib/db/schema";
import { getCurrentUserWithProfile } from "@/lib/auth/helpers";
import { requireRateLimit } from "@/lib/rate-limit";

const itemSchema = z.object({
  key: z.string().min(1).max(100),
  productId: z.string().uuid(),
  variantId: z.string().uuid().nullable(),
  slug: z.string().min(1).max(255),
  name: z.string().min(1).max(255),
  categoryName: z.string().max(255).nullable(),
  unitPrice: z.number().nonnegative(),
  compareAtPrice: z.number().nonnegative().nullable(),
  imageUrl: z.string().max(2048).nullable(),
  weight: z.string().max(100).nullable(),
  optionsLabel: z.string().max(255).nullable(),
  quantity: z.number().int().min(1).max(999),
  maxStock: z.number().int().min(0).max(99999),
  needsVariant: z.boolean().optional(),
});

const itemsSchema = z.array(itemSchema).max(200);

export type ServerCartItem = z.infer<typeof itemSchema>;

export async function getServerCart(): Promise<ServerCartItem[]> {
  const currentUser = await getCurrentUserWithProfile();
  if (!currentUser) return [];

  const rows = await db
    .select({ snapshot: cartItems.snapshot })
    .from(cartItems)
    .where(eq(cartItems.userId, currentUser.session.user.id));

  const saved = rows
    .map((r) => itemSchema.safeParse(r.snapshot))
    .filter((p): p is { success: true; data: ServerCartItem } => p.success)
    .map((p) => p.data);
  return mergeFreshItems(saved, saved, await refreshCartItems(saved));
}

/**
 * Current data for each line, null for lines no longer sold. Works for guests
 * too. A null result means the cart could not be checked.
 */
export async function refreshCart(
  items: ServerCartItem[],
): Promise<(ServerCartItem | null)[] | null> {
  const parsed = itemsSchema.safeParse(items);
  if (!parsed.success) return null;
  const limit = await requireRateLimit("cartSync");
  if (!limit.success) return null;
  return refreshCartItems(parsed.data);
}

export async function syncCart(
  items: ServerCartItem[],
): Promise<ServerCartItem[]> {
  const currentUser = await getCurrentUserWithProfile();
  if (!currentUser) return [];
  const limit = await requireRateLimit("cartSync", {
    identifier: `user:${currentUser.session.user.id}`,
  });
  if (!limit.success) return [];

  const parsed = itemsSchema.safeParse(items);
  if (!parsed.success) return [];

  const userId = currentUser.session.user.id;
  const dedupedByKey = new Map<string, ServerCartItem>();
  for (const item of parsed.data) dedupedByKey.set(item.key, item);
  const desired = Array.from(dedupedByKey.values());

  // One batch: if the insert fails (a product was just deleted), the saved
  // cart must not be left empty.
  const clearCart = db.delete(cartItems).where(eq(cartItems.userId, userId));
  try {
    if (desired.length > 0) {
      await db.batch([
        clearCart,
        db.insert(cartItems).values(
          desired.map((item) => ({
            userId,
            cartKey: item.key,
            productId: item.productId,
            variantId: item.variantId,
            quantity: item.quantity,
            snapshot: item,
          })),
        ),
      ]);
    } else {
      await clearCart;
    }
  } catch (error) {
    console.error("[cart] sync failed", error);
    return [];
  }

  return desired;
}
