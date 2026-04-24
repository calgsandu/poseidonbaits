"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { neonAuthUsers, userProfiles, userRoleEnum } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/auth/helpers";

const roleSchema = z.enum(userRoleEnum.enumValues);

export async function updateUserRole(
  userId: string,
  role: z.infer<typeof roleSchema>,
): Promise<{ ok: boolean; message: string }> {
  const currentUser = await requireAdmin();
  if (currentUser.profile?.role !== "super_admin") {
    return {
      ok: false,
      message: "Doar un super admin poate schimba rolurile.",
    };
  }

  if (!roleSchema.safeParse(role).success) {
    return { ok: false, message: "Rol invalid." };
  }
  if (userId === currentUser.session.user.id) {
    return { ok: false, message: "Nu îți poți schimba propriul rol." };
  }

  try {
    const [syncedUser] = await db
      .select({ id: neonAuthUsers.id })
      .from(neonAuthUsers)
      .where(eq(neonAuthUsers.id, userId))
      .limit(1);
    if (!syncedUser) return { ok: false, message: "Utilizator inexistent." };

    await db
      .insert(userProfiles)
      .values({ userId, role })
      .onConflictDoUpdate({
        target: userProfiles.userId,
        set: { role, updatedAt: new Date() },
      });

    revalidatePath("/admin/utilizatori");
    return { ok: true, message: "Rol actualizat." };
  } catch (error) {
    console.error(error);
    return { ok: false, message: "Eroare la salvare." };
  }
}
