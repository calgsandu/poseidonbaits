"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { orderStatusEnum, orderStatusHistory, orders } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/auth/helpers";
import { requireRateLimit } from "@/lib/rate-limit";

const statusSchema = z.enum(orderStatusEnum.enumValues);

const updateSchema = z.object({
  orderId: z.string().uuid(),
  status: statusSchema,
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

  const { orderId, status, note, adminNotes } = parsed.data;

  try {
    const [existing] = await db
      .select({ status: orders.status })
      .from(orders)
      .where(eq(orders.id, orderId))
      .limit(1);
    if (!existing) return { ok: false, message: "Comandă inexistentă." };

    const completedAt =
      status === "delivered" || status === "refunded" ? new Date() : null;

    await db
      .update(orders)
      .set({
        status,
        adminNotes: adminNotes ? adminNotes : null,
        completedAt,
        updatedAt: new Date(),
      })
      .where(eq(orders.id, orderId));

    if (existing.status !== status) {
      await db.insert(orderStatusHistory).values({
        orderId,
        oldStatus: existing.status,
        newStatus: status,
        changedBy: currentUser.session.user.id,
        note: note ? note : null,
      });
    }

    revalidatePath("/admin/comenzi");
    revalidatePath(`/admin/comenzi/${orderId}`);
    return { ok: true, message: "Comandă actualizată." };
  } catch (error) {
    console.error(error);
    return { ok: false, message: "Eroare la actualizare." };
  }
}
