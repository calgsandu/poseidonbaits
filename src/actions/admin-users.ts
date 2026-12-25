"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { neonAuthUsers, userProfiles, userRoleEnum } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/auth/helpers";
import { requireRateLimit } from "@/lib/rate-limit";

const roleSchema = z.enum(userRoleEnum.enumValues);

export async function updateUserRole(
  userId: string,
  role: z.infer<typeof roleSchema>,
): Promise<{ ok: boolean; message: string }> {
  const currentUser = await requireAdmin();
  const limit = await requireRateLimit("adminWrite", {
    identifier: `user:${currentUser.session.user.id}`,
  });
  if (!limit.success) return { ok: false, message: limit.message };
  const actorRole = currentUser.profile?.role;
  if (actorRole !== "admin" && actorRole !== "super_admin") {
    return { ok: false, message: "Acces interzis." };
  }

  if (!roleSchema.safeParse(role).success || typeof userId !== "string") {
    return { ok: false, message: "Rol invalid." };
  }
  if (userId === currentUser.session.user.id) {
    return { ok: false, message: "Nu îți poți schimba propriul rol." };
  }

  if (role === "super_admin" && actorRole !== "super_admin") {
    return {
      ok: false,
      message: "Doar un super admin poate atribui acest rol.",
    };
  }

  try {
    // With no super admin yet, admins keep managing roles, or nobody could.
    if (actorRole !== "super_admin") {
      const [superAdmin] = await db
        .select({ userId: userProfiles.userId })
        .from(userProfiles)
        .where(eq(userProfiles.role, "super_admin"))
        .limit(1);
      if (superAdmin) {
        return { ok: false, message: "Doar un super admin poate schimba roluri." };
      }
    }

    const [syncedUser] = await db
      .select({ id: neonAuthUsers.id })
      .from(neonAuthUsers)
      .where(eq(neonAuthUsers.id, userId))
      .limit(1);
    if (!syncedUser) return { ok: false, message: "Utilizator inexistent." };

    const [targetProfile] = await db
      .select({ role: userProfiles.role })
      .from(userProfiles)
      .where(eq(userProfiles.userId, userId))
      .limit(1);
    if (targetProfile?.role === "super_admin" && actorRole !== "super_admin") {
      return {
        ok: false,
        message: "Doar un super admin poate modifica un super admin.",
      };
    }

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
