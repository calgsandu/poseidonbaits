"use server";

import { eq } from "drizzle-orm";
import { revalidatePath, updateTag } from "next/cache";
import { db } from "@/lib/db";
import { CATEGORIES_CACHE_TAG } from "@/lib/db/queries";
import { categories } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/auth/helpers";
import { requireRateLimit } from "@/lib/rate-limit";
import {
  categoryFormSchema,
  type CategoryFormInput,
} from "@/lib/validations/admin";

type ActionResult<F extends string = string> =
  | { ok: true; message: string; id?: number }
  | { ok: false; message: string; fieldErrors?: Partial<Record<F, string[]>> };

function normalize(input: CategoryFormInput) {
  return {
    name: input.name,
    slug: input.slug,
    description: input.description ? input.description : null,
    imageUrl: input.imageUrl ? input.imageUrl : null,
    parentId:
      typeof input.parentId === "number" && input.parentId > 0
        ? input.parentId
        : null,
    sortOrder: input.sortOrder ?? 0,
    isVisible: input.isVisible ?? true,
    seoTitle: input.seoTitle ? input.seoTitle : null,
    seoDescription: input.seoDescription ? input.seoDescription : null,
  };
}

export async function createCategory(
  values: CategoryFormInput,
): Promise<ActionResult<keyof CategoryFormInput & string>> {
  const currentUser = await requireAdmin();
  const limit = await requireRateLimit("adminWrite", {
    identifier: `user:${currentUser.session.user.id}`,
  });
  if (!limit.success) return { ok: false, message: limit.message };
  const parsed = categoryFormSchema.safeParse(values);
  if (!parsed.success) {
    return {
      ok: false,
      fieldErrors: parsed.error.flatten()
        .fieldErrors as Partial<Record<keyof CategoryFormInput & string, string[]>>,
      message: "Verifică datele categoriei.",
    };
  }

  try {
    const [row] = await db
      .insert(categories)
      .values(normalize(parsed.data))
      .returning({ id: categories.id });
    revalidatePath("/admin/categorii");
    revalidatePath("/");
    updateTag(CATEGORIES_CACHE_TAG);
    return { ok: true, id: row.id, message: "Categorie creată." };
  } catch (error) {
    console.error(error);
    return { ok: false, message: "Eroare la salvare. Slug deja folosit?" };
  }
}

export async function updateCategory(
  id: number,
  values: CategoryFormInput,
): Promise<ActionResult<keyof CategoryFormInput & string>> {
  const currentUser = await requireAdmin();
  const limit = await requireRateLimit("adminWrite", {
    identifier: `user:${currentUser.session.user.id}`,
  });
  if (!limit.success) return { ok: false, message: limit.message };
  const parsed = categoryFormSchema.safeParse(values);
  if (!parsed.success) {
    return {
      ok: false,
      fieldErrors: parsed.error.flatten()
        .fieldErrors as Partial<Record<keyof CategoryFormInput & string, string[]>>,
      message: "Verifică datele categoriei.",
    };
  }

  const data = normalize(parsed.data);
  if (data.parentId === id) {
    return { ok: false, message: "O categorie nu poate fi părintele propriu." };
  }

  try {
    await db
      .update(categories)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(categories.id, id));
    revalidatePath("/admin/categorii");
    revalidatePath("/");
    updateTag(CATEGORIES_CACHE_TAG);
    return { ok: true, message: "Categorie actualizată." };
  } catch (error) {
    console.error(error);
    return { ok: false, message: "Eroare la salvare." };
  }
}

export async function deleteCategory(id: number): Promise<ActionResult> {
  const currentUser = await requireAdmin();
  const limit = await requireRateLimit("adminWrite", {
    identifier: `user:${currentUser.session.user.id}`,
  });
  if (!limit.success) return { ok: false, message: limit.message };
  try {
    await db.delete(categories).where(eq(categories.id, id));
    revalidatePath("/admin/categorii");
    revalidatePath("/");
    updateTag(CATEGORIES_CACHE_TAG);
    return { ok: true, message: "Categorie ștearsă." };
  } catch (error) {
    console.error(error);
    return { ok: false, message: "Eroare la ștergere." };
  }
}
