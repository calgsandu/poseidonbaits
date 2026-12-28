import { v2 as cloudinary } from "cloudinary";
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/helpers";
import { db } from "@/lib/db";
import { PRODUCTS_CACHE_TAG } from "@/lib/db/queries";
import {
  categoryOptionTypes,
  productImageOptionValues,
  productImages,
  productVariantOptions,
  productVariants,
  products,
  variantOptionValues,
} from "@/lib/db/schema";
import { isImageRuleSupportedByVariants } from "@/lib/product-image-rules";
import { rateLimitResponse, requireRateLimit } from "@/lib/rate-limit";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

const imageRuleSchema = z.object({
  optionValues: z
    .array(
      z.object({
        optionTypeId: z.number().int().positive(),
        optionValueId: z.number().int().positive(),
      }),
    )
    .max(20)
    .refine(
      (rows) =>
        new Set(rows.map((row) => row.optionTypeId)).size === rows.length,
      "Alege cel mult o valoare pentru fiecare tip.",
    ),
});

function revalidateProduct(productId: string, productSlug: string) {
  revalidatePath("/admin/produse");
  revalidatePath(`/admin/produse/${productId}`);
  revalidatePath("/magazin");
  revalidatePath(`/magazin/${productSlug}`);
  revalidatePath("/");
  revalidateTag(PRODUCTS_CACHE_TAG, "max");
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string; imageId: string }> },
) {
  const ipLimit = await requireRateLimit("adminWrite", { request });
  if (!ipLimit.success) return rateLimitResponse(ipLimit);

  const currentUser = await requireAdmin();
  const limit = await requireRateLimit("adminWrite", {
    request,
    identifier: `user:${currentUser.session.user.id}`,
  });
  if (!limit.success) return rateLimitResponse(limit);

  if (!request.headers.get("content-type")?.includes("application/json")) {
    return NextResponse.json(
      { message: "Conținutul cererii trebuie să fie JSON." },
      { status: 415 },
    );
  }

  const { id, imageId } = await params;
  const [product] = await db
    .select({
      id: products.id,
      slug: products.slug,
      categoryId: products.categoryId,
    })
    .from(products)
    .where(eq(products.id, id))
    .limit(1);

  if (!product) {
    return NextResponse.json(
      { message: "Produsul nu a fost găsit." },
      { status: 404 },
    );
  }

  const [image] = await db
    .select({ id: productImages.id })
    .from(productImages)
    .where(
      and(
        eq(productImages.id, imageId),
        eq(productImages.productId, product.id),
      ),
    )
    .limit(1);

  if (!image) {
    return NextResponse.json(
      { message: "Imaginea nu a fost găsită." },
      { status: 404 },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = imageRuleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        message:
          parsed.error.issues[0]?.message ?? "Asocierea imaginii este invalidă.",
      },
      { status: 400 },
    );
  }

  const optionValues = parsed.data.optionValues;
  if (optionValues.length > 0) {
    if (!product.categoryId) {
      return NextResponse.json(
        { message: "Produsul trebuie să aibă o categorie cu opțiuni." },
        { status: 400 },
      );
    }

    const valueIds = optionValues.map((row) => row.optionValueId);
    const allowedRows = await db
      .select({
        optionTypeId: variantOptionValues.optionTypeId,
        optionValueId: variantOptionValues.id,
      })
      .from(variantOptionValues)
      .innerJoin(
        categoryOptionTypes,
        and(
          eq(categoryOptionTypes.optionTypeId, variantOptionValues.optionTypeId),
          eq(categoryOptionTypes.categoryId, product.categoryId),
        ),
      )
      .where(inArray(variantOptionValues.id, valueIds));

    const allowedPairs = new Set(
      allowedRows.map(
        (row) => `${row.optionTypeId}:${row.optionValueId}`,
      ),
    );
    const hasInvalidValue = optionValues.some(
      (row) => !allowedPairs.has(`${row.optionTypeId}:${row.optionValueId}`),
    );
    if (hasInvalidValue) {
      return NextResponse.json(
        { message: "Una dintre opțiuni nu aparține categoriei produsului." },
        { status: 400 },
      );
    }

    const variantRows = await db
      .select({ id: productVariants.id })
      .from(productVariants)
      .where(eq(productVariants.productId, product.id));
    const variantIds = variantRows.map((variant) => variant.id);
    const variantOptionRows =
      variantIds.length === 0
        ? []
        : await db
            .select({
              variantId: productVariantOptions.variantId,
              optionTypeId: productVariantOptions.optionTypeId,
              optionValueId: productVariantOptions.optionValueId,
            })
            .from(productVariantOptions)
            .where(inArray(productVariantOptions.variantId, variantIds));
    const variantRules = variantIds.map((variantId) =>
      variantOptionRows
        .filter((row) => row.variantId === variantId)
        .map(({ optionTypeId, optionValueId }) => ({
          optionTypeId,
          optionValueId,
        })),
    );

    if (!isImageRuleSupportedByVariants(optionValues, variantRules)) {
      return NextResponse.json(
        { message: "Combinația aleasă nu există în variantele produsului." },
        { status: 400 },
      );
    }
  }

  // neon-http driver has no interactive transactions; batch runs these
  // statements atomically in a single round-trip.
  const deleteExisting = db
    .delete(productImageOptionValues)
    .where(eq(productImageOptionValues.imageId, image.id));
  if (optionValues.length > 0) {
    await db.batch([
      deleteExisting,
      db.insert(productImageOptionValues).values(
        optionValues.map((row) => ({
          imageId: image.id,
          optionTypeId: row.optionTypeId,
          optionValueId: row.optionValueId,
        })),
      ),
    ]);
  } else {
    await deleteExisting;
  }

  revalidateProduct(product.id, product.slug);
  return NextResponse.json({ optionValues });
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string; imageId: string }> },
) {
  const ipLimit = await requireRateLimit("adminWrite", { request });
  if (!ipLimit.success) return rateLimitResponse(ipLimit);

  const currentUser = await requireAdmin();
  const limit = await requireRateLimit("adminWrite", {
    request,
    identifier: `user:${currentUser.session.user.id}`,
  });
  if (!limit.success) return rateLimitResponse(limit);

  const { id, imageId } = await params;

  const [product] = await db
    .select({ id: products.id, slug: products.slug })
    .from(products)
    .where(eq(products.id, id))
    .limit(1);

  if (!product) {
    return NextResponse.json(
      { message: "Produsul nu a fost găsit." },
      { status: 404 },
    );
  }

  const [target] = await db
    .select({
      id: productImages.id,
      publicId: productImages.publicId,
      isPrimary: productImages.isPrimary,
    })
    .from(productImages)
    .where(
      and(
        eq(productImages.productId, product.id),
        eq(productImages.id, imageId),
      ),
    )
    .limit(1);

  if (!target) {
    return NextResponse.json(
      { message: "Imaginea nu a fost găsită." },
      { status: 404 },
    );
  }

  await db.delete(productImages).where(eq(productImages.id, target.id));

  if (target.publicId) {
    try {
      await cloudinary.uploader.destroy(target.publicId, {
        resource_type: "image",
      });
    } catch {
      // ignore Cloudinary cleanup failure — DB row already removed.
    }
  }

  if (target.isPrimary) {
    const [nextPrimary] = await db
      .select({ id: productImages.id })
      .from(productImages)
      .where(eq(productImages.productId, product.id))
      .orderBy(asc(productImages.sortOrder), asc(productImages.id))
      .limit(1);

    if (nextPrimary) {
      await db
        .update(productImages)
        .set({ isPrimary: true, updatedAt: new Date() })
        .where(eq(productImages.id, nextPrimary.id));
    }
  }

  const remaining = await db
    .select({
      id: productImages.id,
      url: productImages.url,
      publicId: productImages.publicId,
      altText: productImages.altText,
      sortOrder: productImages.sortOrder,
      isPrimary: productImages.isPrimary,
    })
    .from(productImages)
    .where(eq(productImages.productId, product.id))
    .orderBy(desc(productImages.isPrimary), asc(productImages.sortOrder));

  revalidateProduct(product.id, product.slug);

  return NextResponse.json({ images: remaining });
}
