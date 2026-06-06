"use server";

import { desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { addresses, userProfiles } from "@/lib/db/schema";
import { requireAuth } from "@/lib/auth/helpers";
import { requireRateLimit } from "@/lib/rate-limit";
import {
  updateAccountProfileSchema,
  updateDefaultAddressSchema,
  type UpdateAccountProfileInput,
  type UpdateDefaultAddressInput,
} from "@/lib/validations/account";

type ActionSuccess = {
  ok: true;
  message: string;
};

type ActionError<Field extends string> = {
  ok: false;
  fieldErrors?: Partial<Record<Field, string[]>>;
  message: string;
};

export type UpdateAccountProfileResult = ActionSuccess | ActionError<"phone">;
export type UpdateDefaultAddressResult =
  | ActionSuccess
  | ActionError<
      "fullName" | "phone" | "street" | "city" | "region" | "postalCode" | "country"
    >;

export async function updateAccountProfile(
  values: UpdateAccountProfileInput,
): Promise<UpdateAccountProfileResult> {
  const parsed = updateAccountProfileSchema.safeParse(values);

  if (!parsed.success) {
    return {
      ok: false,
      fieldErrors: parsed.error.flatten().fieldErrors,
      message: "Completează corect datele contului.",
    };
  }

  const currentUser = await requireAuth();
  const userId = currentUser.session.user.id;
  const limit = await requireRateLimit("accountWrite", {
    identifier: `user:${userId}`,
  });
  if (!limit.success) {
    return { ok: false, message: limit.message };
  }

  await db
    .insert(userProfiles)
    .values({
      userId,
      phone: parsed.data.phone,
    })
    .onConflictDoUpdate({
      target: userProfiles.userId,
      set: {
        phone: parsed.data.phone,
        updatedAt: new Date(),
      },
    });

  revalidatePath("/cont");

  return {
    ok: true,
    message: "Datele contului au fost actualizate.",
  };
}

export async function upsertDefaultAddress(
  values: UpdateDefaultAddressInput,
): Promise<UpdateDefaultAddressResult> {
  const parsed = updateDefaultAddressSchema.safeParse(values);

  if (!parsed.success) {
    return {
      ok: false,
      fieldErrors: parsed.error.flatten().fieldErrors,
      message: "Completează corect adresa de livrare.",
    };
  }

  const currentUser = await requireAuth();
  const userId = currentUser.session.user.id;
  const limit = await requireRateLimit("accountWrite", {
    identifier: `user:${userId}`,
  });
  if (!limit.success) {
    return { ok: false, message: limit.message };
  }

  const [existingDefault] = await db
    .select({ id: addresses.id, label: addresses.label })
    .from(addresses)
    .where(eq(addresses.userId, userId))
    .orderBy(desc(addresses.isDefault), desc(addresses.updatedAt))
    .limit(1);

  await db
    .update(addresses)
    .set({ isDefault: false, updatedAt: new Date() })
    .where(eq(addresses.userId, userId));

  if (existingDefault) {
    await db
      .update(addresses)
      .set({
        label: existingDefault.label ?? "Adresa principală",
        fullName: parsed.data.fullName,
        phone: parsed.data.phone,
        street: parsed.data.street,
        city: parsed.data.city,
        region: parsed.data.region,
        postalCode: parsed.data.postalCode,
        country: parsed.data.country,
        isDefault: true,
        updatedAt: new Date(),
      })
      .where(eq(addresses.id, existingDefault.id));
  } else {
    await db.insert(addresses).values({
      userId,
      label: "Adresa principală",
      fullName: parsed.data.fullName,
      phone: parsed.data.phone,
      street: parsed.data.street,
      city: parsed.data.city,
      region: parsed.data.region,
      postalCode: parsed.data.postalCode,
      country: parsed.data.country,
      isDefault: true,
    });
  }

  revalidatePath("/cont");

  return {
    ok: true,
    message: "Adresa principală a fost salvată.",
  };
}
