"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import {
  categoryOptionTypes,
  variantOptionTypes,
  variantOptionValues,
} from "@/lib/db/schema";
import { requireAdmin } from "@/lib/auth/helpers";
import { requireRateLimit } from "@/lib/rate-limit";
import {
  optionTypeFormSchema,
  optionValueFormSchema,
  type OptionTypeFormInput,
  type OptionValueFormInput,
} from "@/lib/validations/admin";

type Result = { ok: true; message: string } | { ok: false; message: string };

export async function createOptionType(
  values: OptionTypeFormInput,
): Promise<Result> {
  const currentUser = await requireAdmin();
  const limit = await requireRateLimit("adminWrite", {
    identifier: `user:${currentUser.session.user.id}`,
  });
  if (!limit.success) return { ok: false, message: limit.message };
  const parsed = optionTypeFormSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, message: "Date invalide." };
  }
  try {
    await db.insert(variantOptionTypes).values(parsed.data);
    revalidatePath("/admin/variante");
    return { ok: true, message: "Tip de opțiune creat." };
  } catch (error) {
    console.error(error);
    return { ok: false, message: "Eroare — slug folosit?" };
  }
}

export async function deleteOptionType(id: number): Promise<Result> {
  const currentUser = await requireAdmin();
  const limit = await requireRateLimit("adminWrite", {
    identifier: `user:${currentUser.session.user.id}`,
  });
  if (!limit.success) return { ok: false, message: limit.message };
  try {
    await db.delete(variantOptionTypes).where(eq(variantOptionTypes.id, id));
    revalidatePath("/admin/variante");
    return { ok: true, message: "Tip șters." };
  } catch (error) {
    console.error(error);
    return { ok: false, message: "Eroare la ștergere." };
  }
}

export async function createOptionValue(
  values: OptionValueFormInput,
): Promise<Result> {
  const currentUser = await requireAdmin();
  const limit = await requireRateLimit("adminWrite", {
    identifier: `user:${currentUser.session.user.id}`,
  });
  if (!limit.success) return { ok: false, message: limit.message };
  const parsed = optionValueFormSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, message: "Date invalide." };
  }
  try {
    await db.insert(variantOptionValues).values(parsed.data);
    revalidatePath("/admin/variante");
    return { ok: true, message: "Valoare adăugată." };
  } catch (error) {
    console.error(error);
    return { ok: false, message: "Eroare." };
  }
}

export async function deleteOptionValue(id: number): Promise<Result> {
  const currentUser = await requireAdmin();
  const limit = await requireRateLimit("adminWrite", {
    identifier: `user:${currentUser.session.user.id}`,
  });
  if (!limit.success) return { ok: false, message: limit.message };
  try {
    await db.delete(variantOptionValues).where(eq(variantOptionValues.id, id));
    revalidatePath("/admin/variante");
    return { ok: true, message: "Valoare ștearsă." };
  } catch (error) {
    console.error(error);
    return { ok: false, message: "Eroare la ștergere." };
  }
}

export async function setCategoryOptionTypes(
  categoryId: number,
  optionTypeIds: number[],
): Promise<Result> {
  const currentUser = await requireAdmin();
  const limit = await requireRateLimit("adminWrite", {
    identifier: `user:${currentUser.session.user.id}`,
  });
  if (!limit.success) return { ok: false, message: limit.message };
  try {
    await db
      .delete(categoryOptionTypes)
      .where(eq(categoryOptionTypes.categoryId, categoryId));
    if (optionTypeIds.length) {
      await db.insert(categoryOptionTypes).values(
        optionTypeIds.map((optionTypeId, idx) => ({
          categoryId,
          optionTypeId,
          sortOrder: idx,
        })),
      );
    }
    revalidatePath("/admin/variante");
    return { ok: true, message: "Asociere salvată." };
  } catch (error) {
    console.error(error);
    return { ok: false, message: "Eroare la salvare." };
  }
}

export async function removeCategoryOptionType(
  categoryId: number,
  optionTypeId: number,
): Promise<Result> {
  const currentUser = await requireAdmin();
  const limit = await requireRateLimit("adminWrite", {
    identifier: `user:${currentUser.session.user.id}`,
  });
  if (!limit.success) return { ok: false, message: limit.message };
  await db
    .delete(categoryOptionTypes)
    .where(
      and(
        eq(categoryOptionTypes.categoryId, categoryId),
        eq(categoryOptionTypes.optionTypeId, optionTypeId),
      ),
    );
  revalidatePath("/admin/variante");
  return { ok: true, message: "Asociere ștearsă." };
}
