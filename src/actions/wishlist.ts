"use server";

import { and, eq, inArray, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { products, wishlistItems } from "@/lib/db/schema";
import { getCurrentUserWithProfile } from "@/lib/auth/helpers";
import { requireRateLimit } from "@/lib/rate-limit";

const itemSchema = z.object({
  productId: z.string().uuid(),
  slug: z.string().min(1).max(255),
  name: z.string().min(1).max(255),
  categoryName: z.string().max(255).nullable(),
  basePrice: z.number().nonnegative(),
  priceFrom: z.boolean().optional(),
  compareAtPrice: z.number().nonnegative().nullable(),
  imageUrl: z.string().max(2048).nullable(),
  weight: z.string().max(100).nullable(),
  isNew: z.boolean(),
  promotionLabel: z.string().max(255).nullable(),
});

const itemsSchema = z.array(itemSchema).max(500);

export type ServerWishlistItem = z.infer<typeof itemSchema>;

export async function getServerWishlist(): Promise<ServerWishlistItem[]> {
  const currentUser = await getCurrentUserWithProfile();
  if (!currentUser) return [];

  const rows = await db
    .select({ snapshot: wishlistItems.snapshot })
    .from(wishlistItems)
    .where(eq(wishlistItems.userId, currentUser.session.user.id));

  return rows
    .map((r) => itemSchema.safeParse(r.snapshot))
    .filter((p): p is { success: true; data: ServerWishlistItem } => p.success)
    .map((p) => p.data);
}

export async function syncWishlist(
  items: ServerWishlistItem[],
): Promise<ServerWishlistItem[]> {
  const currentUser = await getCurrentUserWithProfile();
  if (!currentUser) return [];
  const limit = await requireRateLimit("wishlistSync", {
    identifier: `user:${currentUser.session.user.id}`,
  });
  if (!limit.success) return [];

  const parsed = itemsSchema.safeParse(items);
  if (!parsed.success) return [];

  const userId = currentUser.session.user.id;
  const dedupedByProduct = new Map<string, ServerWishlistItem>();
  for (const item of parsed.data) dedupedByProduct.set(item.productId, item);
  // Browsers keep favourites for products deleted since. One of those would make
  // the whole insert fail, so only products that still exist are saved.
  const known =
    dedupedByProduct.size > 0
      ? await db
          .select({ id: products.id })
          .from(products)
          .where(inArray(products.id, [...dedupedByProduct.keys()]))
      : [];
  const knownIds = new Set(known.map((p) => p.id));
  const desired = [...dedupedByProduct.values()].filter((i) => knownIds.has(i.productId));

  const existing = await db
    .select({ productId: wishlistItems.productId })
    .from(wishlistItems)
    .where(eq(wishlistItems.userId, userId));

  const desiredIds = new Set(desired.map((i) => i.productId));
  const toRemove = existing
    .map((r) => r.productId)
    .filter((id) => !desiredIds.has(id));

  if (toRemove.length > 0) {
    await db
      .delete(wishlistItems)
      .where(
        and(
          eq(wishlistItems.userId, userId),
          inArray(wishlistItems.productId, toRemove),
        ),
      );
  }

  if (desired.length > 0) {
    await db
      .insert(wishlistItems)
      .values(
        desired.map((item) => ({
          userId,
          productId: item.productId,
          snapshot: item,
        })),
      )
      .onConflictDoUpdate({
        target: [wishlistItems.userId, wishlistItems.productId],
        set: { snapshot: sql`excluded.snapshot` },
      });
  }

  return desired;
}
