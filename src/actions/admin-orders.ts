"use server";

import { and, asc, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { withTransaction } from "@/lib/db";
import {
  orderItems,
  orderStatusEnum,
  orderStatusHistory,
  orders,
  productVariants,
} from "@/lib/db/schema";
import { requireAdmin } from "@/lib/auth/helpers";
import { getStockChange } from "@/lib/order-stock";
import { requireRateLimit } from "@/lib/rate-limit";

const statusSchema = z.enum(orderStatusEnum.enumValues);

const updateSchema = z.object({
  orderId: z.string().uuid(),
  status: statusSchema,
  /** The status the admin was looking at. Refused when it changed meanwhile. */
  from: statusSchema.optional(),
  note: z.string().trim().max(1000).optional(),
  adminNotes: z.string().trim().max(2000).optional(),
});

export type UpdateOrderInput = z.input<typeof updateSchema>;

export async function updateOrderStatus(
  values: UpdateOrderInput,
): Promise<{ ok: boolean; message: string }> {
  const currentUser = await requireAdmin();
  const limit = await requireRateLimit("adminWrite", {
    identifier: `user:${currentUser.session.user.id}`,
  });
  if (!limit.success) return { ok: false, message: limit.message };
  const parsed = updateSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, message: "Date invalide." };
  }

  const { orderId, status, from, note, adminNotes } = parsed.data;

  try {
    const stockChange = await withTransaction(async (tx) => {
      // Locked, so two saves at once can't both put the same stock back.
      const [existing] = await tx
        .select({ status: orders.status })
        .from(orders)
        .where(eq(orders.id, orderId))
        .limit(1)
        .for("update");
      if (!existing) throw new Error("ORDER_NOT_FOUND");
      if (from && existing.status !== from) throw new Error("ORDER_CHANGED");

      const statusChanged = existing.status !== status;
      await tx
        .update(orders)
        .set({
          status,
          // Left out = the notes stay as they are; empty = they are cleared.
          ...(adminNotes !== undefined && { adminNotes: adminNotes || null }),
          ...(statusChanged && {
            completedAt:
              status === "delivered" || status === "refunded"
                ? new Date()
                : null,
          }),
          updatedAt: new Date(),
        })
        .where(eq(orders.id, orderId));
      if (!statusChanged) return 0;

      const change = getStockChange(existing.status, status);
      if (change !== 0) {
        const items = await tx
          .select({
            variantId: orderItems.variantId,
            quantity: orderItems.quantity,
          })
          .from(orderItems)
          .where(eq(orderItems.orderId, orderId))
          .orderBy(asc(orderItems.variantId));

        for (const { variantId, quantity } of items) {
          if (!variantId) continue;
          const delta = change * quantity;
          const [updated] = await tx
            .update(productVariants)
            .set({
              stock: sql`${productVariants.stock} + ${delta}`,
              updatedAt: new Date(),
            })
            .where(
              and(
                eq(productVariants.id, variantId),
                sql`${productVariants.stock} + ${delta} >= 0`,
              ),
            )
            .returning({ id: productVariants.id });
          if (!updated) throw new Error("STOCK_TOO_LOW");
        }
      }

      await tx.insert(orderStatusHistory).values({
        orderId,
        oldStatus: existing.status,
        newStatus: status,
        changedBy: currentUser.session.user.id,
        note: note ? note : null,
      });
      return change;
    });

    revalidatePath("/admin");
    revalidatePath("/admin/comenzi");
    revalidatePath(`/admin/comenzi/${orderId}`);
    return {
      ok: true,
      message:
        stockChange === 1
          ? "Comandă actualizată. Produsele au fost puse înapoi în stoc."
          : "Comandă actualizată.",
    };
  } catch (error) {
    if (error instanceof Error && error.message === "ORDER_NOT_FOUND") {
      return { ok: false, message: "Comandă inexistentă." };
    }
    if (error instanceof Error && error.message === "ORDER_CHANGED") {
      return {
        ok: false,
        message: "Altcineva a schimbat comanda între timp. Reîncarcă pagina.",
      };
    }
    if (error instanceof Error && error.message === "STOCK_TOO_LOW") {
      return {
        ok: false,
        message: "Nu mai este stoc suficient pentru a redeschide comanda.",
      };
    }
    console.error(error);
    return { ok: false, message: "Eroare la actualizare." };
  }
}
