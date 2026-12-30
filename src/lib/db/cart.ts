import "server-only";

import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { getUnitPrice } from "@/lib/cart";
import { findMatchingImageIndex } from "@/lib/product-image-rules";
import type { CartItem } from "@/lib/stores/cart-store";
import { db } from "./index";
import {
  categories,
  productImageOptionValues,
  productImages,
  productVariantOptions,
  productVariants,
  products,
  variantOptionTypes,
  variantOptionValues,
} from "./schema";

/**
 * Cart lines are saved as a copy of the product, which goes stale when the
 * admin changes a price or replaces a photo. This returns each line with
 * current data, in the same order, or null if it can no longer be ordered.
 *
 * A line without a variant gets the product's only variant. If there are
 * several, only the customer can choose, so it is marked `needsVariant`.
 */
export async function refreshCartItems(
  items: CartItem[],
): Promise<(CartItem | null)[]> {
  if (items.length === 0) return [];

  const productIds = items.map((item) => item.productId);

  const [productRows, variantRows, optionRows, imageRows, imageOptionRows] =
    await Promise.all([
      db
        .select({
          id: products.id,
          slug: products.slug,
          name: products.name,
          basePrice: products.basePrice,
          compareAtPrice: products.compareAtPrice,
          weight: products.weight,
          categoryName: categories.name,
        })
        .from(products)
        .leftJoin(categories, eq(categories.id, products.categoryId))
        .where(and(inArray(products.id, productIds), eq(products.isActive, true))),
      db
        .select({
          id: productVariants.id,
          productId: productVariants.productId,
          price: productVariants.price,
          compareAtPrice: productVariants.compareAtPrice,
          stock: productVariants.stock,
        })
        .from(productVariants)
        .where(
          and(
            inArray(productVariants.productId, productIds),
            eq(productVariants.isActive, true),
          ),
        ),
      db
        .select({
          variantId: productVariantOptions.variantId,
          typeId: productVariantOptions.optionTypeId,
          typeName: variantOptionTypes.name,
          valueId: productVariantOptions.optionValueId,
          value: variantOptionValues.value,
        })
        .from(productVariantOptions)
        .innerJoin(
          productVariants,
          eq(productVariants.id, productVariantOptions.variantId),
        )
        .innerJoin(
          variantOptionTypes,
          eq(variantOptionTypes.id, productVariantOptions.optionTypeId),
        )
        .innerJoin(
          variantOptionValues,
          eq(variantOptionValues.id, productVariantOptions.optionValueId),
        )
        .where(inArray(productVariants.productId, productIds))
        .orderBy(asc(productVariantOptions.id)),
      db
        .select({
          id: productImages.id,
          productId: productImages.productId,
          url: productImages.url,
          sortOrder: productImages.sortOrder,
        })
        .from(productImages)
        .where(inArray(productImages.productId, productIds))
        .orderBy(
          desc(productImages.isPrimary),
          asc(productImages.sortOrder),
          asc(productImages.id),
        ),
      db
        .select({
          imageId: productImageOptionValues.imageId,
          optionTypeId: productImageOptionValues.optionTypeId,
          optionValueId: productImageOptionValues.optionValueId,
        })
        .from(productImageOptionValues)
        .innerJoin(
          productImages,
          eq(productImages.id, productImageOptionValues.imageId),
        )
        .where(inArray(productImages.productId, productIds)),
    ]);

  return items.map((item) => {
    const product = productRows.find((p) => p.id === item.productId);
    if (!product) return null;

    const variants = variantRows.filter((v) => v.productId === product.id);
    const variant = item.variantId
      ? variants.find((v) => v.id === item.variantId)
      : variants.length === 1
        ? variants[0]
        : null;
    if (variant === undefined) return null;

    const options = optionRows.filter((o) => o.variantId === variant?.id);
    const images = imageRows
      .filter((image) => image.productId === product.id)
      .map((image) => ({
        ...image,
        optionValues: imageOptionRows.filter((o) => o.imageId === image.id),
      }));
    const selected = Object.fromEntries(
      options.map((o) => [o.typeId, o.valueId]),
    );
    // A variant's 0 means "no old price", as on the product page.
    const compareAtPrice =
      Number(variant?.compareAtPrice) || product.compareAtPrice;

    return {
      key: `${product.id}:${variant?.id ?? "base"}`,
      productId: product.id,
      variantId: variant?.id ?? null,
      slug: product.slug,
      name: product.name,
      categoryName: product.categoryName,
      unitPrice: getUnitPrice(
        Number(product.basePrice),
        variant ? Number(variant.price) : null,
      ),
      compareAtPrice: compareAtPrice === null ? null : Number(compareAtPrice),
      imageUrl:
        images[findMatchingImageIndex(images, selected) ?? 0]?.url ?? null,
      weight: product.weight,
      optionsLabel: variant
        ? options.map((o) => `${o.typeName}: ${o.value}`).join(", ") || null
        : product.weight,
      quantity: item.quantity,
      maxStock: variant ? variant.stock : 99,
      needsVariant: !variant && variants.length > 1,
    };
  });
}
