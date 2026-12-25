import "server-only";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "@/lib/db";
import { neonAuthUsers, userProfiles, userRoleEnum } from "@/lib/db/schema";
import { getSessionReadOnly, type AuthSession } from "./server";

type UserRole = (typeof userRoleEnum.enumValues)[number];

export type CurrentUser = {
  profile: {
    role: UserRole;
    phone: string | null;
    createdAt: Date;
    updatedAt: Date;
  } | null;
  session: AuthSession;
};

async function getUserProfile(userId: string) {
  const [profile] = await db
    .select({
      role: userProfiles.role,
      phone: userProfiles.phone,
      createdAt: userProfiles.createdAt,
      updatedAt: userProfiles.updatedAt,
    })
    .from(userProfiles)
    .where(eq(userProfiles.userId, userId))
    .limit(1);

  return profile ?? null;
}

export async function ensureUserProfile(userId: string) {
  const existingProfile = await getUserProfile(userId);
  if (existingProfile) return existingProfile;

  const [syncedUser] = await db
    .select({ id: neonAuthUsers.id })
    .from(neonAuthUsers)
    .where(eq(neonAuthUsers.id, userId))
    .limit(1);

  if (!syncedUser) {
    return null;
  }

  await db
    .insert(userProfiles)
    .values({ userId })
    .onConflictDoNothing({ target: userProfiles.userId });

  return getUserProfile(userId);
}

// cache(): the layout and the page both ask, once per request is enough.
export const getCurrentUserWithProfile = cache(async () => {
  const { data: session } = await getSessionReadOnly();

  if (!session?.user) {
    return null;
  }

  const profile = await ensureUserProfile(session.user.id);

  return {
    session,
    profile,
  } satisfies CurrentUser;
});

export async function requireAuth() {
  const currentUser = await getCurrentUserWithProfile();

  if (!currentUser) {
    redirect("/autentificare");
  }

  return currentUser;
}

/**
 * Call it in every admin page, not only in the layout: a request can ask for
 * the page alone, and then the layout never runs.
 */
export async function requireAdmin() {
  const currentUser = await requireAuth();
  const role = currentUser.profile?.role ?? "customer";

  if (role !== "admin" && role !== "super_admin") {
    redirect("/cont");
  }

  return currentUser;
}
