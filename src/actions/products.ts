"use server";

import { eq } from "drizzle-orm";
import { revalidatePath, updateTag } from "next/cache";
import { db } from "@/lib/db";
import { PRODUCTS_CACHE_TAG } from "@/lib/db/queries";
import {
  productVariantOptions,
  productVariants,
  products,
  variantOptionValues,
} from "@/lib/db/schema";
import { requireAdmin } from "@/lib/auth/helpers";
import { requireRateLimit } from "@/lib/rate-limit";
import {
  productFormSchema,
  productVariantFormSchema,
  variantBasicsSchema,
  type ProductFormInput,
  type ProductVariantFormInput,
} from "@/lib/validations/admin";

type ActionResult<F extends string = string> =
  | { ok: true; message: string; id?: string }
  | { ok: false; message: string; fieldErrors?: Partial<Record<F, string[]>> };

function normalize(input: ProductFormInput) {
  return {
    name: input.name,
    slug: input.slug,
    description: input.description ? input.description : null,
    categoryId:
      typeof input.categoryId === "number" && input.categoryId > 0
        ? input.categoryId
        : null,
    basePrice: String(input.basePrice),
    compareAtPrice:
      typeof input.compareAtPrice === "number"
        ? String(input.compareAtPrice)
        : null,
    weight: input.weight ? input.weight : null,
    isActive: input.isActive ?? true,
    isFeatured: input.isFeatured ?? false,
    isNew: input.isNew ?? false,
    isPromotion: input.isPromotion ?? false,
    promotionLabel: input.promotionLabel ? input.promotionLabel : null,
    promotionDescription: input.promotionDescription
      ? input.promotionDescription
      : null,
    sortOrder: input.sortOrder ?? 0,
    seoTitle: input.seoTitle ? input.seoTitle : null,
    seoDescription: input.seoDescription ? input.seoDescription : null,
  };
}

export async function createProduct(
  values: ProductFormInput,
): Promise<ActionResult<keyof ProductFormInput & string>> {
  const currentUser = await requireAdmin();
  const limit = await requireRateLimit("adminWrite", {
    identifier: `user:${currentUser.session.user.id}`,
  });
  if (!limit.success) return { ok: false, message: limit.message };
  const parsed = productFormSchema.safeParse(values);
  if (!parsed.success) {
    return {
      ok: false,
      fieldErrors: parsed.error.flatten().fieldErrors as Partial<
        Record<keyof ProductFormInput & string, string[]>
      >,
      message: "Verifică datele produsului.",
    };
  }

  try {
    const [row] = await db
      .insert(products)
      .values(normalize(parsed.data))
      .returning({ id: products.id });
    revalidatePath("/admin/produse");
    revalidatePath("/");
    updateTag(PRODUCTS_CACHE_TAG);
    return { ok: true, id: row.id, message: "Produs creat." };
  } catch (error) {
    console.error(error);
    return { ok: false, message: "Eroare — slug deja folosit?" };
  }
}

export async function updateProduct(
  id: string,
  values: ProductFormInput,
): Promise<ActionResult<keyof ProductFormInput & string>> {
  const currentUser = await requireAdmin();
  const limit = await requireRateLimit("adminWrite", {
    identifier: `user:${currentUser.session.user.id}`,
  });
  if (!limit.success) return { ok: false, message: limit.message };
  const parsed = productFormSchema.safeParse(values);
  if (!parsed.success) {
    return {
      ok: false,
      fieldErrors: parsed.error.flatten().fieldErrors as Partial<
        Record<keyof ProductFormInput & string, string[]>
      >,
      message: "Verifică datele produsului.",
    };
  }
  try {
    await db
      .update(products)
      .set({ ...normalize(parsed.data), updatedAt: new Date() })
      .where(eq(products.id, id));
    revalidatePath("/admin/produse");
    revalidatePath("/");
    updateTag(PRODUCTS_CACHE_TAG);
    return { ok: true, message: "Produs actualizat." };
  } catch (error) {
    console.error(error);
    return { ok: false, message: "Eroare la salvare." };
  }
}

export async function deleteProduct(
  id: string,
): Promise<{ ok: boolean; message: string }> {
  const currentUser = await requireAdmin();
  const limit = await requireRateLimit("adminWrite", {
    identifier: `user:${currentUser.session.user.id}`,
  });
  if (!limit.success) return { ok: false, message: limit.message };
  try {
    await db.delete(products).where(eq(products.id, id));
    revalidatePath("/admin/produse");
    revalidatePath("/");
    updateTag(PRODUCTS_CACHE_TAG);
    return { ok: true, message: "Produs șters." };
  } catch (error) {
    console.error(error);
    return { ok: false, message: "Eroare la ștergere." };
  }
}

export async function createVariant(
  values: ProductVariantFormInput,
): Promise<{ ok: boolean; message: string }> {
  const currentUser = await requireAdmin();
  const limit = await requireRateLimit("adminWrite", {
    identifier: `user:${currentUser.session.user.id}`,
  });
  if (!limit.success) return { ok: false, message: limit.message };
  const parsed = productVariantFormSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, message: "Date invalide." };
  }
  const data = parsed.data;

  try {
    const [variant] = await db
      .insert(productVariants)
      .values({
        productId: data.productId,
        sku: data.sku ? data.sku : null,
        price: String(data.price),
        compareAtPrice:
          typeof data.compareAtPrice === "number"
            ? String(data.compareAtPrice)
            : null,
        stock: data.stock,
        isActive: data.isActive,
        sortOrder: data.sortOrder,
      })
      .returning({ id: productVariants.id });

    if (data.optionValueIds.length) {
      const valueRows = await db
        .select({
          id: variantOptionValues.id,
          optionTypeId: variantOptionValues.optionTypeId,
        })
        .from(variantOptionValues);
      const byId = new Map(valueRows.map((v) => [v.id, v.optionTypeId]));

      const rows = data.optionValueIds
        .map((valueId) => {
          const typeId = byId.get(valueId);
          if (!typeId) return null;
          return {
            variantId: variant.id,
            optionTypeId: typeId,
            optionValueId: valueId,
          };
        })
        .filter((r): r is NonNullable<typeof r> => r !== null);

      if (rows.length) {
        await db.insert(productVariantOptions).values(rows);
      }
    }

    revalidatePath(`/admin/produse/${data.productId}`);
    revalidatePath("/");
    updateTag(PRODUCTS_CACHE_TAG);
    return { ok: true, message: "Variantă creată." };
  } catch (error) {
    console.error(error);
    return { ok: false, message: "Eroare la salvarea variantei." };
  }
}

export async function updateVariantBasics(
  variantId: string,
  price: number,
  stock: number,
  isActive: boolean,
  sku: string | null,
): Promise<{ ok: boolean; message: string }> {
  const currentUser = await requireAdmin();
  const limit = await requireRateLimit("adminWrite", {
    identifier: `user:${currentUser.session.user.id}`,
  });
  if (!limit.success) return { ok: false, message: limit.message };
  const parsed = variantBasicsSchema.safeParse({
    price,
    stock,
    isActive,
    sku: sku ?? "",
  });
  if (!parsed.success) {
    return { ok: false, message: "Preț sau stoc invalid." };
  }
  const data = parsed.data;
  try {
    await db
      .update(productVariants)
      .set({
        price: String(data.price),
        stock: data.stock,
        isActive: data.isActive,
        sku: data.sku ? data.sku : null,
        updatedAt: new Date(),
      })
      .where(eq(productVariants.id, variantId));
    revalidatePath("/");
    updateTag(PRODUCTS_CACHE_TAG);
    return { ok: true, message: "Variantă actualizată." };
  } catch (error) {
    console.error(error);
    return { ok: false, message: "Eroare." };
  }
}

export async function deleteVariant(
  variantId: string,
  productId: string,
): Promise<{ ok: boolean; message: string }> {
  const currentUser = await requireAdmin();
  const limit = await requireRateLimit("adminWrite", {
    identifier: `user:${currentUser.session.user.id}`,
  });
  if (!limit.success) return { ok: false, message: limit.message };
  await db
    .delete(productVariantOptions)
    .where(eq(productVariantOptions.variantId, variantId));
  await db.delete(productVariants).where(eq(productVariants.id, variantId));
  revalidatePath(`/admin/produse/${productId}`);
  revalidatePath("/");
  updateTag(PRODUCTS_CACHE_TAG);
  return { ok: true, message: "Variantă ștearsă." };
}
