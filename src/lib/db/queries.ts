import { parseSocialLink, SOCIAL_NETWORKS, type SocialLinks } from "@/lib/social-links";
import { and, asc, desc, eq, gte, inArray, lte, ne, or, sql } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import {
  SHIPPING_SETTING_KEYS,
  toShippingRates,
  type ShippingRates,
} from "@/lib/shipping";
import { findMatchingImageIndex } from "@/lib/product-image-rules";
import { findVariantByFilter } from "@/lib/variant-selection";
import { db } from "./index";
import { listPrice } from "./list-price";
import {
  blogPostTags,
  blogPosts,
  blogTags,
  categories,
  catchesGallery,
  productImageOptionValues,
  productImages,
  productVariantOptions,
  productVariants,
  products,
  siteSettings,
  variantOptionTypes,
  variantOptionValues,
} from "./schema";

export const CATEGORIES_CACHE_TAG = "categories";
export const PRODUCTS_CACHE_TAG = "products";
export const CATCHES_CACHE_TAG = "catches";
export const BLOG_CACHE_TAG = "blog";

export type VisibleCategory = {
  id: number;
  name: string;
  slug: string;
  imageUrl: string | null;
  description: string | null;
  sortOrder: number;
  parentId: number | null;
};

// The nav tree renders on every request of every route, so this query is the
// hottest one in the app. Cache it and bust it from the category actions.
async function fetchVisibleCategories(): Promise<VisibleCategory[]> {
  const rows = await db
    .select({
      id: categories.id,
      name: categories.name,
      slug: categories.slug,
      imageUrl: categories.imageUrl,
      description: categories.description,
      sortOrder: categories.sortOrder,
      parentId: categories.parentId,
    })
    .from(categories)
    .where(eq(categories.isVisible, true))
    .orderBy(asc(categories.sortOrder), asc(categories.name));
  return rows;
}

export const getVisibleCategories = unstable_cache(
  fetchVisibleCategories,
  ["visible-categories"],
  { tags: [CATEGORIES_CACHE_TAG], revalidate: 3600 },
);

export const SETTINGS_CACHE_TAG = "settings";

export const getShippingRates = unstable_cache(
  async (): Promise<ShippingRates> => {
    const rows = await db
      .select({ key: siteSettings.key, value: siteSettings.value })
      .from(siteSettings)
      .where(inArray(siteSettings.key, Object.values(SHIPPING_SETTING_KEYS)));
    return toShippingRates(rows);
  },
  ["shipping-rates"],
  { tags: [SETTINGS_CACHE_TAG], revalidate: 3600 },
);

export const getSocialLinks = unstable_cache(
  async (): Promise<SocialLinks> => {
    const rows = await db
      .select({ key: siteSettings.key, value: siteSettings.value })
      .from(siteSettings)
      .where(inArray(siteSettings.key, SOCIAL_NETWORKS.map((n) => n.key)));
    // Checked again: a link typed before this form existed could be anything.
    return Object.fromEntries(rows.map((r) => [r.key, parseSocialLink(r.value) ?? ""]));
  },
  ["social-links"],
  { tags: [SETTINGS_CACHE_TAG], revalidate: 3600 },
);

// Same rows, same order as the cached full list — filter it instead of paying
// for another round-trip.
export async function getSubcategories(parentId: number): Promise<VisibleCategory[]> {
  const all = await getVisibleCategories();
  return all.filter((c) => c.parentId === parentId);
}

export async function getCategoryBySlug(slug: string) {
  const rows = await db
    .select()
    .from(categories)
    .where(and(eq(categories.slug, slug), eq(categories.isVisible, true)))
    .limit(1);
  return rows[0] ?? null;
}

export type CategoryFilterType = {
  typeId: number;
  typeName: string;
  typeSlug: string;
  values: { id: number; value: string; sortOrder: number }[];
};

export async function getCategoryFilters(
  categoryId: number | number[],
): Promise<CategoryFilterType[]> {
  const ids = Array.isArray(categoryId) ? categoryId : [categoryId];

  // Only return option types & values actually used by active products/variants
  // in the viewed categories. This dedupes types (same slug across subcategories)
  // and hides values that don't apply to any product here.
  const rows = await db
    .selectDistinct({
      typeId: variantOptionTypes.id,
      typeName: variantOptionTypes.name,
      typeSlug: variantOptionTypes.slug,
      valueId: variantOptionValues.id,
      value: variantOptionValues.value,
      valueSortOrder: variantOptionValues.sortOrder,
    })
    .from(products)
    .innerJoin(productVariants, eq(productVariants.productId, products.id))
    .innerJoin(
      productVariantOptions,
      eq(productVariantOptions.variantId, productVariants.id),
    )
    .innerJoin(
      variantOptionTypes,
      eq(variantOptionTypes.id, productVariantOptions.optionTypeId),
    )
    .innerJoin(
      variantOptionValues,
      eq(variantOptionValues.id, productVariantOptions.optionValueId),
    )
    .where(
      and(
        eq(products.isActive, true),
        eq(productVariants.isActive, true),
        ids.length === 1
          ? eq(products.categoryId, ids[0]!)
          : inArray(products.categoryId, ids),
      ),
    );

  const byType = new Map<number, CategoryFilterType>();
  for (const r of rows) {
    let entry = byType.get(r.typeId);
    if (!entry) {
      entry = {
        typeId: r.typeId,
        typeName: r.typeName,
        typeSlug: r.typeSlug,
        values: [],
      };
      byType.set(r.typeId, entry);
    }
    if (!entry.values.some((v) => v.id === r.valueId)) {
      entry.values.push({
        id: r.valueId,
        value: r.value,
        sortOrder: r.valueSortOrder,
      });
    }
  }

  const result = Array.from(byType.values());
  for (const t of result) {
    t.values.sort((a, b) => a.sortOrder - b.sortOrder || a.value.localeCompare(b.value));
  }
  result.sort((a, b) => a.typeName.localeCompare(b.typeName));
  return result;
}

export type CategoryProductFilters = {
  priceMin?: number;
  priceMax?: number;
  optionValueIdsByType?: Record<number, number[]>;
  sort?: "featured" | "price-asc" | "price-desc" | "newest";
  page?: number;
  pageSize?: number;
};

export type CategoryProductCard = {
  id: string;
  slug: string;
  name: string;
  categoryName: string | null;
  /** The price to show: that of the variant in the photo (see listPrice). */
  basePrice: number;
  /** The photo fits several variants and some cost more than `basePrice`. */
  priceFrom: boolean;
  compareAtPrice: number | null;
  isNew: boolean;
  isFeatured: boolean;
  promotionLabel: string | null;
  weight: string | null;
  imageUrl: string | null;
  createdAt: Date;
  /** The variant that fits the active filters, if any are set. */
  variantId?: string;
};

/** For each product, the variant that fits the filters and that variant's photo. */
async function getFilteredVariants(
  productIds: string[],
  valueIdsByType: Record<number, number[]>,
): Promise<Map<string, { variantId: string; imageUrl: string | null }>> {
  const result = new Map<
    string,
    { variantId: string; imageUrl: string | null }
  >();
  if (productIds.length === 0 || Object.keys(valueIdsByType).length === 0) {
    return result;
  }

  const [variantRows, imageRows] = await Promise.all([
    db
      .select({
        id: productVariants.id,
        productId: productVariants.productId,
        stock: productVariants.stock,
        typeId: productVariantOptions.optionTypeId,
        valueId: productVariantOptions.optionValueId,
      })
      .from(productVariants)
      .innerJoin(
        productVariantOptions,
        eq(productVariantOptions.variantId, productVariants.id),
      )
      .where(
        and(
          inArray(productVariants.productId, productIds),
          eq(productVariants.isActive, true),
        ),
      )
      .orderBy(asc(productVariants.sortOrder), asc(productVariants.id)),
    // Photos without a rule belong to every variant, so they are left out.
    db
      .select({
        id: productImages.id,
        productId: productImages.productId,
        url: productImages.url,
        sortOrder: productImages.sortOrder,
        optionTypeId: productImageOptionValues.optionTypeId,
        optionValueId: productImageOptionValues.optionValueId,
      })
      .from(productImages)
      .innerJoin(
        productImageOptionValues,
        eq(productImageOptionValues.imageId, productImages.id),
      )
      .where(inArray(productImages.productId, productIds))
      .orderBy(
        desc(productImages.isPrimary),
        asc(productImages.sortOrder),
        asc(productImages.id),
      ),
  ]);

  const variants = Array.from(
    Map.groupBy(variantRows, (row) => row.id).values(),
    (rows) => ({ ...rows[0]!, options: rows }),
  );
  const images = Array.from(
    Map.groupBy(imageRows, (row) => row.id).values(),
    (rows) => ({ ...rows[0]!, optionValues: rows }),
  );

  for (const productId of productIds) {
    const variant = findVariantByFilter(
      variants.filter((v) => v.productId === productId),
      valueIdsByType,
    );
    if (!variant) continue;

    const productPhotos = images.filter((i) => i.productId === productId);
    const index = findMatchingImageIndex(
      productPhotos,
      Object.fromEntries(variant.options.map((o) => [o.typeId, o.valueId])),
    );
    result.set(productId, {
      variantId: variant.id,
      imageUrl: index === null ? null : productPhotos[index]!.url,
    });
  }
  return result;
}

export async function getProductsByCategory(
  categoryIds: number | number[],
  filters: CategoryProductFilters = {},
): Promise<{ items: CategoryProductCard[]; total: number }> {
  const ids = Array.isArray(categoryIds) ? categoryIds : [categoryIds];
  const {
    priceMin,
    priceMax,
    optionValueIdsByType = {},
    sort = "featured",
    page = 1,
    pageSize = 24,
  } = filters;
  const price = listPrice({ valueIdsByType: optionValueIdsByType });

  const conds = [
    ids.length === 1 ? eq(products.categoryId, ids[0]!) : inArray(products.categoryId, ids),
    eq(products.isActive, true),
  ];
  if (typeof priceMin === "number") {
    conds.push(gte(price.max, priceMin.toString()));
  }
  if (typeof priceMax === "number") {
    conds.push(lte(price.min, priceMax.toString()));
  }

  for (const [typeIdStr, valueIds] of Object.entries(optionValueIdsByType)) {
    if (!valueIds || valueIds.length === 0) continue;
    const typeId = Number(typeIdStr);
    conds.push(
      sql`EXISTS (
        SELECT 1 FROM ${productVariants} pv
        JOIN ${productVariantOptions} pvo ON pvo.variant_id = pv.id
        WHERE pv.product_id = ${products.id}
          AND pv.is_active = true
          AND pvo.option_type_id = ${typeId}
          AND pvo.option_value_id IN (${sql.join(
            valueIds.map((v) => sql`${v}`),
            sql`, `,
          )})
      )`,
    );
  }

  const orderBy = (() => {
    switch (sort) {
      case "price-asc":
        return [asc(price.min), asc(products.name)];
      case "price-desc":
        return [desc(price.min), asc(products.name)];
      case "newest":
        return [desc(products.createdAt), asc(products.name)];
      case "featured":
      default:
        return [
          desc(products.isFeatured),
          asc(products.sortOrder),
          asc(products.name),
        ];
    }
  })();

  const where = and(...conds);

  // Kept lazy so the count runs alongside the page query, not before it.
  const totalQuery = db
    .select({ count: sql<number>`count(*)::int` })
    .from(products)
    .where(where);

  const primaryImage = db
    .select({
      productId: productImages.productId,
      url: sql<string>`min(${productImages.url})`.as("primary_url"),
    })
    .from(productImages)
    .where(eq(productImages.isPrimary, true))
    .groupBy(productImages.productId)
    .as("primary_img");

  const anyImage = db
    .select({
      productId: productImages.productId,
      url: sql<string>`min(${productImages.url})`.as("any_url"),
    })
    .from(productImages)
    .groupBy(productImages.productId)
    .as("any_img");

  const rowsQuery = db
    .select({
      id: products.id,
      slug: products.slug,
      name: products.name,
      basePrice: price.min,
      maxPrice: price.max,
      compareAtPrice: price.compareAt,
      isNew: products.isNew,
      isFeatured: products.isFeatured,
      promotionLabel: products.promotionLabel,
      weight: products.weight,
      createdAt: products.createdAt,
      categoryName: categories.name,
      primaryImageUrl: primaryImage.url,
      anyImageUrl: anyImage.url,
    })
    .from(products)
    .leftJoin(categories, eq(categories.id, products.categoryId))
    .leftJoin(primaryImage, eq(primaryImage.productId, products.id))
    .leftJoin(anyImage, eq(anyImage.productId, products.id))
    .where(where)
    .orderBy(...orderBy)
    .limit(pageSize)
    .offset((page - 1) * pageSize);

  const [totalRows, rows] = await Promise.all([totalQuery, rowsQuery]);
  const total = totalRows[0]?.count ?? 0;
  const filteredVariants = await getFilteredVariants(
    rows.map((r) => r.id),
    optionValueIdsByType,
  );

  const items: CategoryProductCard[] = rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    name: r.name,
    categoryName: r.categoryName,
    basePrice: Number(r.basePrice),
    priceFrom: Number(r.maxPrice) > Number(r.basePrice),
    compareAtPrice: r.compareAtPrice !== null ? Number(r.compareAtPrice) : null,
    isNew: r.isNew,
    isFeatured: r.isFeatured,
    promotionLabel: r.promotionLabel,
    weight: r.weight,
    imageUrl:
      filteredVariants.get(r.id)?.imageUrl ??
      r.primaryImageUrl ??
      r.anyImageUrl ??
      null,
    createdAt: r.createdAt,
    variantId: filteredVariants.get(r.id)?.variantId,
  }));

  return { items, total };
}

export type ShopProductFilters = {
  categoryIds?: number[];
  priceMin?: number;
  priceMax?: number;
  search?: string;
  sort?: "featured" | "price-asc" | "price-desc" | "newest";
  page?: number;
  pageSize?: number;
};

export async function getShopProducts(
  filters: ShopProductFilters = {},
): Promise<{ items: CategoryProductCard[]; total: number }> {
  const {
    categoryIds,
    priceMin,
    priceMax,
    search,
    sort = "featured",
    page = 1,
    pageSize = 24,
  } = filters;
  const price = listPrice();

  const conds = [eq(products.isActive, true)];
  if (categoryIds && categoryIds.length > 0) {
    conds.push(inArray(products.categoryId, categoryIds));
  }
  if (typeof priceMin === "number") {
    conds.push(gte(price.max, priceMin.toString()));
  }
  if (typeof priceMax === "number") {
    conds.push(lte(price.min, priceMax.toString()));
  }
  const trimmedSearch = search?.trim();
  if (trimmedSearch) {
    const tokens = trimmedSearch
      .split(/\s+/)
      .map((t) => t.trim())
      .filter((t) => t.length >= 3)
      // Every word adds several subqueries.
      .slice(0, 6);
    const STRIP_FROM = "ăâîșşțţ- ";
    const STRIP_TO = "aaisstt";
    const SPACE_FROM = "ăâîșşțţ-";
    const SPACE_TO = "aaisstt ";
    const stripNormalize = (s: string) =>
      s
        .toLowerCase()
        .replace(/[ăâ]/g, "a")
        .replace(/î/g, "i")
        .replace(/[șş]/g, "s")
        .replace(/[țţ]/g, "t")
        .replace(/[\s-]/g, "");
    const spaceNormalize = (s: string) =>
      s
        .toLowerCase()
        .replace(/[ăâ]/g, "a")
        .replace(/î/g, "i")
        .replace(/[șş]/g, "s")
        .replace(/[țţ]/g, "t")
        .replace(/-/g, " ");
    const FUZZY_THRESHOLD = 0.72;
    for (const token of tokens) {
      const stripped = stripNormalize(token);
      const spaced = spaceNormalize(token);
      if (stripped.length < 3) continue;
      const ilikePattern = `%${stripped}%`;
      const canFuzzy = stripped.length >= 5;
      const tokenCond = or(
        sql`translate(lower(${products.name}), ${STRIP_FROM}, ${STRIP_TO}) ILIKE ${ilikePattern}`,
        sql`translate(lower(${products.slug}), ${STRIP_FROM}, ${STRIP_TO}) ILIKE ${ilikePattern}`,
        sql`EXISTS (
          SELECT 1 FROM ${categories} c
          WHERE c.id = ${products.categoryId}
            AND translate(lower(c.name), ${STRIP_FROM}, ${STRIP_TO}) ILIKE ${ilikePattern}
        )`,
        sql`EXISTS (
          SELECT 1 FROM ${productVariants} pv
          JOIN ${productVariantOptions} pvo ON pvo.variant_id = pv.id
          JOIN ${variantOptionValues} vov ON vov.id = pvo.option_value_id
          WHERE pv.product_id = ${products.id}
            AND translate(lower(vov.value), ${STRIP_FROM}, ${STRIP_TO}) ILIKE ${ilikePattern}
        )`,
        ...(canFuzzy
          ? [
              sql`word_similarity(${spaced}, translate(lower(${products.name}), ${SPACE_FROM}, ${SPACE_TO})) >= ${FUZZY_THRESHOLD}`,
              sql`EXISTS (
                SELECT 1 FROM ${productVariants} pv
                JOIN ${productVariantOptions} pvo ON pvo.variant_id = pv.id
                JOIN ${variantOptionValues} vov ON vov.id = pvo.option_value_id
                WHERE pv.product_id = ${products.id}
                  AND word_similarity(${spaced}, translate(lower(vov.value), ${SPACE_FROM}, ${SPACE_TO})) >= ${FUZZY_THRESHOLD}
              )`,
            ]
          : []),
      );
      if (tokenCond) conds.push(tokenCond);
    }
  }

  const orderBy = (() => {
    switch (sort) {
      case "price-asc":
        return [asc(price.min), asc(products.name)];
      case "price-desc":
        return [desc(price.min), asc(products.name)];
      case "newest":
        return [desc(products.createdAt), asc(products.name)];
      case "featured":
      default:
        return [
          desc(products.isFeatured),
          asc(products.sortOrder),
          asc(products.name),
        ];
    }
  })();

  const where = and(...conds);

  // Kept lazy so the count runs alongside the page query, not before it.
  const totalQuery = db
    .select({ count: sql<number>`count(*)::int` })
    .from(products)
    .where(where);

  const primaryImage = db
    .select({
      productId: productImages.productId,
      url: sql<string>`min(${productImages.url})`.as("primary_url"),
    })
    .from(productImages)
    .where(eq(productImages.isPrimary, true))
    .groupBy(productImages.productId)
    .as("primary_img");

  const anyImage = db
    .select({
      productId: productImages.productId,
      url: sql<string>`min(${productImages.url})`.as("any_url"),
    })
    .from(productImages)
    .groupBy(productImages.productId)
    .as("any_img");

  const rowsQuery = db
    .select({
      id: products.id,
      slug: products.slug,
      name: products.name,
      basePrice: price.min,
      maxPrice: price.max,
      compareAtPrice: price.compareAt,
      isNew: products.isNew,
      isFeatured: products.isFeatured,
      promotionLabel: products.promotionLabel,
      weight: products.weight,
      createdAt: products.createdAt,
      categoryName: categories.name,
      primaryImageUrl: primaryImage.url,
      anyImageUrl: anyImage.url,
    })
    .from(products)
    .leftJoin(categories, eq(categories.id, products.categoryId))
    .leftJoin(primaryImage, eq(primaryImage.productId, products.id))
    .leftJoin(anyImage, eq(anyImage.productId, products.id))
    .where(where)
    .orderBy(...orderBy)
    .limit(pageSize)
    .offset((page - 1) * pageSize);

  const [totalRows, rows] = await Promise.all([totalQuery, rowsQuery]);
  const total = totalRows[0]?.count ?? 0;

  const items: CategoryProductCard[] = rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    name: r.name,
    categoryName: r.categoryName,
    basePrice: Number(r.basePrice),
    priceFrom: Number(r.maxPrice) > Number(r.basePrice),
    compareAtPrice: r.compareAtPrice !== null ? Number(r.compareAtPrice) : null,
    isNew: r.isNew,
    isFeatured: r.isFeatured,
    promotionLabel: r.promotionLabel,
    weight: r.weight,
    imageUrl: r.primaryImageUrl ?? r.anyImageUrl ?? null,
    createdAt: r.createdAt,
  }));

  return { items, total };
}

export async function getShopPriceBounds(categoryIds?: number[]) {
  const price = listPrice();
  const conds = [eq(products.isActive, true)];
  if (categoryIds && categoryIds.length > 0) {
    conds.push(inArray(products.categoryId, categoryIds));
  }
  const rows = await db
    .select({
      minPrice: sql<string | null>`min(${price.min})`,
      maxPrice: sql<string | null>`max(${price.max})`,
    })
    .from(products)
    .where(and(...conds));
  const min = rows[0]?.minPrice ? Number(rows[0].minPrice) : 0;
  const max = rows[0]?.maxPrice ? Number(rows[0].maxPrice) : 0;
  return { min, max };
}

export async function getCategoryPriceBounds(categoryId: number | number[]) {
  const price = listPrice();
  const ids = Array.isArray(categoryId) ? categoryId : [categoryId];
  const rows = await db
    .select({
      minPrice: sql<string | null>`min(${price.min})`,
      maxPrice: sql<string | null>`max(${price.max})`,
    })
    .from(products)
    .where(
      and(
        ids.length === 1
          ? eq(products.categoryId, ids[0]!)
          : inArray(products.categoryId, ids),
        eq(products.isActive, true),
      ),
    );
  const min = rows[0]?.minPrice ? Number(rows[0].minPrice) : 0;
  const max = rows[0]?.maxPrice ? Number(rows[0].maxPrice) : 0;
  return { min, max };
}

export type ProductDetailImage = {
  id: string;
  url: string;
  altText: string | null;
  isPrimary: boolean;
  sortOrder: number;
  optionValues: { optionTypeId: number; optionValueId: number }[];
};

export type ProductDetailOption = {
  typeId: number;
  typeName: string;
  typeSlug: string;
  valueId: number;
  value: string;
};

export type ProductDetailVariant = {
  id: string;
  sku: string | null;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  sortOrder: number;
  options: ProductDetailOption[];
};

export type ProductDetailOptionType = {
  typeId: number;
  typeName: string;
  typeSlug: string;
  sortOrder: number;
  values: { id: number; value: string; sortOrder: number }[];
};

export type ProductDetail = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  basePrice: number;
  compareAtPrice: number | null;
  isNew: boolean;
  isFeatured: boolean;
  promotionLabel: string | null;
  weight: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  category: { id: number; name: string; slug: string } | null;
  images: ProductDetailImage[];
  optionTypes: ProductDetailOptionType[];
  variants: ProductDetailVariant[];
};

export async function getProductBySlug(
  slug: string,
): Promise<ProductDetail | null> {
  const productRows = await db
    .select({
      id: products.id,
      slug: products.slug,
      name: products.name,
      description: products.description,
      basePrice: products.basePrice,
      compareAtPrice: products.compareAtPrice,
      isNew: products.isNew,
      isFeatured: products.isFeatured,
      promotionLabel: products.promotionLabel,
      weight: products.weight,
      seoTitle: products.seoTitle,
      seoDescription: products.seoDescription,
      categoryId: categories.id,
      categoryName: categories.name,
      categorySlug: categories.slug,
    })
    .from(products)
    .leftJoin(categories, eq(categories.id, products.categoryId))
    .where(and(eq(products.slug, slug), eq(products.isActive, true)))
    .limit(1);

  const p = productRows[0];
  if (!p) return null;

  // Images and variants only depend on the product row, so fetch both at once
  // instead of stacking four sequential round-trips after it.
  const [imageRows, variantRows] = await Promise.all([
    db
      .select({
        id: productImages.id,
        url: productImages.url,
        altText: productImages.altText,
        isPrimary: productImages.isPrimary,
        sortOrder: productImages.sortOrder,
      })
      .from(productImages)
      .where(eq(productImages.productId, p.id))
      .orderBy(
        desc(productImages.isPrimary),
        asc(productImages.sortOrder),
        asc(productImages.id),
      ),
    db
      .select({
        id: productVariants.id,
        sku: productVariants.sku,
        price: productVariants.price,
        compareAtPrice: productVariants.compareAtPrice,
        stock: productVariants.stock,
        sortOrder: productVariants.sortOrder,
      })
      .from(productVariants)
      .where(
        and(
          eq(productVariants.productId, p.id),
          eq(productVariants.isActive, true),
        ),
      )
      .orderBy(asc(productVariants.sortOrder), asc(productVariants.id)),
  ]);

  const imageIds = imageRows.map((image) => image.id);
  const variantIds = variantRows.map((v) => v.id);
  const [imageOptionRows, optionRows] = await Promise.all([
    imageIds.length === 0
      ? []
      : db
          .select({
            imageId: productImageOptionValues.imageId,
            optionTypeId: productImageOptionValues.optionTypeId,
            optionValueId: productImageOptionValues.optionValueId,
          })
          .from(productImageOptionValues)
          .where(inArray(productImageOptionValues.imageId, imageIds)),
    variantIds.length === 0
      ? []
      : db
          .select({
            variantId: productVariantOptions.variantId,
            typeId: variantOptionTypes.id,
            typeName: variantOptionTypes.name,
            typeSlug: variantOptionTypes.slug,
            valueId: variantOptionValues.id,
            value: variantOptionValues.value,
            typeSortOrder: variantOptionValues.sortOrder,
          })
          .from(productVariantOptions)
          .innerJoin(
            variantOptionTypes,
            eq(variantOptionTypes.id, productVariantOptions.optionTypeId),
          )
          .innerJoin(
            variantOptionValues,
            eq(variantOptionValues.id, productVariantOptions.optionValueId),
          )
          .where(inArray(productVariantOptions.variantId, variantIds)),
  ]);

  const productDetailImages: ProductDetailImage[] = imageRows.map((image) => ({
    ...image,
    optionValues: imageOptionRows
      .filter((row) => row.imageId === image.id)
      .map(({ optionTypeId, optionValueId }) => ({
        optionTypeId,
        optionValueId,
      })),
  }));

  const variants: ProductDetailVariant[] = variantRows.map((v) => ({
    id: v.id,
    sku: v.sku,
    price: Number(v.price),
    compareAtPrice: v.compareAtPrice !== null ? Number(v.compareAtPrice) : null,
    stock: v.stock,
    sortOrder: v.sortOrder,
    options: optionRows
      .filter((o) => o.variantId === v.id)
      .map((o) => ({
        typeId: o.typeId,
        typeName: o.typeName,
        typeSlug: o.typeSlug,
        valueId: o.valueId,
        value: o.value,
      })),
  }));

  const typeMap = new Map<number, ProductDetailOptionType>();
  for (const o of optionRows) {
    let t = typeMap.get(o.typeId);
    if (!t) {
      t = {
        typeId: o.typeId,
        typeName: o.typeName,
        typeSlug: o.typeSlug,
        sortOrder: 0,
        values: [],
      };
      typeMap.set(o.typeId, t);
    }
    if (!t.values.some((x) => x.id === o.valueId)) {
      t.values.push({
        id: o.valueId,
        value: o.value,
        sortOrder: o.typeSortOrder,
      });
    }
  }
  const optionTypes = Array.from(typeMap.values())
    .map((t) => ({
      ...t,
      values: t.values.sort(
        (a, b) => a.sortOrder - b.sortOrder || a.value.localeCompare(b.value),
      ),
    }))
    .sort((a, b) => a.typeName.localeCompare(b.typeName));

  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    description: p.description,
    basePrice: Number(p.basePrice),
    compareAtPrice: p.compareAtPrice !== null ? Number(p.compareAtPrice) : null,
    isNew: p.isNew,
    isFeatured: p.isFeatured,
    promotionLabel: p.promotionLabel,
    weight: p.weight,
    seoTitle: p.seoTitle,
    seoDescription: p.seoDescription,
    category:
      p.categoryId && p.categoryName && p.categorySlug
        ? { id: p.categoryId, name: p.categoryName, slug: p.categorySlug }
        : null,
    images: productDetailImages,
    optionTypes,
    variants,
  };
}

async function fetchFeaturedProducts(
  limit: number,
): Promise<CategoryProductCard[]> {
  const price = listPrice();
  const primaryImage = db
    .select({
      productId: productImages.productId,
      url: sql<string>`min(${productImages.url})`.as("primary_url"),
    })
    .from(productImages)
    .where(eq(productImages.isPrimary, true))
    .groupBy(productImages.productId)
    .as("primary_img");

  const anyImage = db
    .select({
      productId: productImages.productId,
      url: sql<string>`min(${productImages.url})`.as("any_url"),
    })
    .from(productImages)
    .groupBy(productImages.productId)
    .as("any_img");

  // Featured first, then anything else fills the row — one query, not two
  // round-trips, since `isFeatured DESC` already gives the old batch order.
  const rows = await db
    .select({
      id: products.id,
      slug: products.slug,
      name: products.name,
      basePrice: price.min,
      maxPrice: price.max,
      compareAtPrice: price.compareAt,
      isNew: products.isNew,
      isFeatured: products.isFeatured,
      promotionLabel: products.promotionLabel,
      weight: products.weight,
      createdAt: products.createdAt,
      categoryName: categories.name,
      primaryImageUrl: primaryImage.url,
      anyImageUrl: anyImage.url,
    })
    .from(products)
    .leftJoin(categories, eq(categories.id, products.categoryId))
    .leftJoin(primaryImage, eq(primaryImage.productId, products.id))
    .leftJoin(anyImage, eq(anyImage.productId, products.id))
    .where(and(eq(products.isActive, true), gte(price.min, "0.01")))
    .orderBy(
      desc(products.isFeatured),
      asc(products.sortOrder),
      desc(products.createdAt),
    )
    .limit(limit);

  const mapped: CategoryProductCard[] = rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    name: r.name,
    categoryName: r.categoryName,
    basePrice: Number(r.basePrice),
    priceFrom: Number(r.maxPrice) > Number(r.basePrice),
    compareAtPrice: r.compareAtPrice !== null ? Number(r.compareAtPrice) : null,
    isNew: r.isNew,
    isFeatured: r.isFeatured,
    promotionLabel: r.promotionLabel,
    weight: r.weight,
    imageUrl: r.primaryImageUrl ?? r.anyImageUrl ?? null,
    createdAt: r.createdAt,
  }));

  if (mapped.length === 0) return mapped;

  const discountRatio = (p: CategoryProductCard) =>
    p.compareAtPrice && p.compareAtPrice > p.basePrice
      ? (p.compareAtPrice - p.basePrice) / p.compareAtPrice
      : 0;

  let bestsellerIdx = mapped
    .map((p, i) => ({ i, r: discountRatio(p) }))
    .filter((x) => x.r > 0)
    .sort((a, b) => b.r - a.r)[0]?.i;

  if (bestsellerIdx === undefined) bestsellerIdx = 0;

  return mapped.map((p, i) => {
    if (i === bestsellerIdx) return { ...p, promotionLabel: "Bestseller" };
    const existing = p.promotionLabel?.trim().toLowerCase();
    if (existing === "bestseller") return { ...p, promotionLabel: null };
    return p;
  });
}

const cachedFeaturedProducts = unstable_cache(
  fetchFeaturedProducts,
  ["featured-products"],
  { tags: [PRODUCTS_CACHE_TAG, CATEGORIES_CACHE_TAG], revalidate: 300 },
);

export async function getFeaturedProducts(
  limit = 8,
): Promise<CategoryProductCard[]> {
  const rows = await cachedFeaturedProducts(limit);
  return rows.map((r) => ({ ...r, createdAt: new Date(r.createdAt) }));
}

export type PromotionProduct = CategoryProductCard & {
  description: string | null;
  promotionDescription: string | null;
};

async function fetchFirstPromotionProduct(): Promise<PromotionProduct | null> {
  const price = listPrice();
  const primaryImage = db
    .select({
      productId: productImages.productId,
      url: sql<string>`min(${productImages.url})`.as("primary_url"),
    })
    .from(productImages)
    .where(eq(productImages.isPrimary, true))
    .groupBy(productImages.productId)
    .as("primary_img");

  const anyImage = db
    .select({
      productId: productImages.productId,
      url: sql<string>`min(${productImages.url})`.as("any_url"),
    })
    .from(productImages)
    .groupBy(productImages.productId)
    .as("any_img");

  const selectCols = {
    id: products.id,
    slug: products.slug,
    name: products.name,
    description: products.description,
    basePrice: price.min,
    maxPrice: price.max,
    compareAtPrice: price.compareAt,
    isNew: products.isNew,
    isFeatured: products.isFeatured,
    promotionLabel: products.promotionLabel,
    promotionDescription: products.promotionDescription,
    weight: products.weight,
    createdAt: products.createdAt,
    categoryName: categories.name,
    primaryImageUrl: primaryImage.url,
    anyImageUrl: anyImage.url,
  };

  // Prefer products with the largest actual discount (compareAtPrice > basePrice).
  // Fall back to admin-flagged promotion products, then anything active.
  const discountedRows = await db
    .select(selectCols)
    .from(products)
    .leftJoin(categories, eq(categories.id, products.categoryId))
    .leftJoin(primaryImage, eq(primaryImage.productId, products.id))
    .leftJoin(anyImage, eq(anyImage.productId, products.id))
    .where(
      and(
        eq(products.isActive, true),
        gte(price.min, "0.01"),
        sql`${price.compareAt} IS NOT NULL AND ${price.compareAt} > ${price.min}`,
      ),
    )
    .orderBy(
      sql`(${price.compareAt} - ${price.min}) / ${price.compareAt} DESC`,
    )
    .limit(1);

  const rows = discountedRows.length
    ? discountedRows
    : await db
        .select(selectCols)
        .from(products)
        .leftJoin(categories, eq(categories.id, products.categoryId))
        .leftJoin(primaryImage, eq(primaryImage.productId, products.id))
        .leftJoin(anyImage, eq(anyImage.productId, products.id))
        .where(
          and(
            eq(products.isActive, true),
            eq(products.isPromotion, true),
            gte(price.min, "0.01"),
          ),
        )
        .orderBy(asc(products.sortOrder), desc(products.createdAt))
        .limit(1);

  const r = rows[0];
  if (!r) return null;
  return {
    id: r.id,
    slug: r.slug,
    name: r.name,
    description: r.description,
    promotionDescription: r.promotionDescription,
    categoryName: r.categoryName,
    basePrice: Number(r.basePrice),
    priceFrom: Number(r.maxPrice) > Number(r.basePrice),
    compareAtPrice: r.compareAtPrice !== null ? Number(r.compareAtPrice) : null,
    isNew: r.isNew,
    isFeatured: r.isFeatured,
    promotionLabel: r.promotionLabel,
    weight: r.weight,
    imageUrl: r.primaryImageUrl ?? r.anyImageUrl ?? null,
    createdAt: r.createdAt,
  };
}

const cachedFirstPromotionProduct = unstable_cache(
  fetchFirstPromotionProduct,
  ["first-promotion-product"],
  { tags: [PRODUCTS_CACHE_TAG, CATEGORIES_CACHE_TAG], revalidate: 300 },
);

export async function getFirstPromotionProduct(): Promise<PromotionProduct | null> {
  const row = await cachedFirstPromotionProduct();
  return row ? { ...row, createdAt: new Date(row.createdAt) } : null;
}

const galleryCatchColumns = {
  id: catchesGallery.id,
  imageUrl: catchesGallery.imageUrl,
  fishType: catchesGallery.fishType,
  weight: catchesGallery.weight,
  description: catchesGallery.description,
  caughtBy: catchesGallery.caughtBy,
  caughtAt: catchesGallery.caughtAt,
  location: catchesGallery.location,
};

export type GalleryCatch = Pick<
  typeof catchesGallery.$inferSelect,
  keyof typeof galleryCatchColumns
>;

const cachedFeaturedCatches = unstable_cache(
  async (limit: number): Promise<GalleryCatch[]> =>
    db
      .select(galleryCatchColumns)
      .from(catchesGallery)
      .where(eq(catchesGallery.isFeatured, true))
      .orderBy(asc(catchesGallery.sortOrder), desc(catchesGallery.createdAt))
      .limit(limit),
  ["featured-catches"],
  { tags: [CATCHES_CACHE_TAG], revalidate: 300 },
);

export async function getFeaturedCatches(limit = 3): Promise<GalleryCatch[]> {
  return cachedFeaturedCatches(limit);
}

// ponytail: no pagination, add it once the gallery passes ~100 photos.
export async function getAllCatches(): Promise<GalleryCatch[]> {
  return db
    .select(galleryCatchColumns)
    .from(catchesGallery)
    .orderBy(asc(catchesGallery.sortOrder), desc(catchesGallery.createdAt));
}

export async function getRelatedProducts(
  categoryId: number,
  excludeProductId: string,
  limit = 4,
): Promise<CategoryProductCard[]> {
  const price = listPrice();
  const primaryImage = db
    .select({
      productId: productImages.productId,
      url: sql<string>`min(${productImages.url})`.as("primary_url"),
    })
    .from(productImages)
    .where(eq(productImages.isPrimary, true))
    .groupBy(productImages.productId)
    .as("primary_img");

  const anyImage = db
    .select({
      productId: productImages.productId,
      url: sql<string>`min(${productImages.url})`.as("any_url"),
    })
    .from(productImages)
    .groupBy(productImages.productId)
    .as("any_img");

  const rows = await db
    .select({
      id: products.id,
      slug: products.slug,
      name: products.name,
      basePrice: price.min,
      maxPrice: price.max,
      compareAtPrice: price.compareAt,
      isNew: products.isNew,
      isFeatured: products.isFeatured,
      promotionLabel: products.promotionLabel,
      weight: products.weight,
      createdAt: products.createdAt,
      categoryName: categories.name,
      primaryImageUrl: primaryImage.url,
      anyImageUrl: anyImage.url,
    })
    .from(products)
    .leftJoin(categories, eq(categories.id, products.categoryId))
    .leftJoin(primaryImage, eq(primaryImage.productId, products.id))
    .leftJoin(anyImage, eq(anyImage.productId, products.id))
    .where(
      and(
        eq(products.isActive, true),
        sql`${products.id} <> ${excludeProductId}`,
      ),
    )
    .orderBy(
      // Same category first; small categories are filled up from the others.
      sql`${products.categoryId} is distinct from ${categoryId}`,
      desc(products.isFeatured),
      asc(products.sortOrder),
      asc(products.name),
    )
    .limit(limit);

  return rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    name: r.name,
    categoryName: r.categoryName,
    basePrice: Number(r.basePrice),
    priceFrom: Number(r.maxPrice) > Number(r.basePrice),
    compareAtPrice: r.compareAtPrice !== null ? Number(r.compareAtPrice) : null,
    isNew: r.isNew,
    isFeatured: r.isFeatured,
    promotionLabel: r.promotionLabel,
    weight: r.weight,
    imageUrl: r.primaryImageUrl ?? r.anyImageUrl ?? null,
    createdAt: r.createdAt,
  }));
}

// ===== BLOG =====

export type BlogPostCard = {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  coverImageUrl: string | null;
  publishedAt: Date | null;
  createdAt: Date;
  tags: { slug: string; name: string }[];
};

export type BlogPostDetail = BlogPostCard & {
  content: string;
  seoTitle: string | null;
  seoDescription: string | null;
  updatedAt: Date;
};

async function attachTagsToPosts<T extends { id: string }>(posts: T[]) {
  if (posts.length === 0) return new Map<string, { slug: string; name: string }[]>();
  const rows = await db
    .select({
      postId: blogPostTags.postId,
      slug: blogTags.slug,
      name: blogTags.name,
    })
    .from(blogPostTags)
    .innerJoin(blogTags, eq(blogTags.id, blogPostTags.tagId))
    .where(
      inArray(
        blogPostTags.postId,
        posts.map((p) => p.id),
      ),
    )
    .orderBy(asc(blogTags.name));
  const map = new Map<string, { slug: string; name: string }[]>();
  for (const r of rows) {
    const list = map.get(r.postId) ?? [];
    list.push({ slug: r.slug, name: r.name });
    map.set(r.postId, list);
  }
  return map;
}

const cachedPublishedBlogPosts = unstable_cache(
  async (limit: number): Promise<BlogPostCard[]> => {
    const rows = await db
      .select({
        id: blogPosts.id,
        slug: blogPosts.slug,
        title: blogPosts.title,
        excerpt: blogPosts.excerpt,
        coverImageUrl: blogPosts.coverImageUrl,
        publishedAt: blogPosts.publishedAt,
        createdAt: blogPosts.createdAt,
      })
      .from(blogPosts)
      .where(eq(blogPosts.status, "published"))
      .orderBy(desc(blogPosts.publishedAt), desc(blogPosts.createdAt))
      .limit(limit);

    const tagMap = await attachTagsToPosts(rows);
    return rows.map((r) => ({ ...r, tags: tagMap.get(r.id) ?? [] }));
  },
  ["published-blog-posts"],
  { tags: [BLOG_CACHE_TAG], revalidate: 300 },
);

export async function getPublishedBlogPosts(limit = 24): Promise<BlogPostCard[]> {
  const rows = await cachedPublishedBlogPosts(limit);
  return rows.map((r) => ({
    ...r,
    publishedAt: r.publishedAt ? new Date(r.publishedAt) : null,
    createdAt: new Date(r.createdAt),
  }));
}

export async function getBlogPostBySlug(
  slug: string,
): Promise<BlogPostDetail | null> {
  const rows = await db
    .select({
      id: blogPosts.id,
      slug: blogPosts.slug,
      title: blogPosts.title,
      excerpt: blogPosts.excerpt,
      content: blogPosts.content,
      coverImageUrl: blogPosts.coverImageUrl,
      publishedAt: blogPosts.publishedAt,
      createdAt: blogPosts.createdAt,
      updatedAt: blogPosts.updatedAt,
      seoTitle: blogPosts.seoTitle,
      seoDescription: blogPosts.seoDescription,
    })
    .from(blogPosts)
    .where(
      and(eq(blogPosts.slug, slug), eq(blogPosts.status, "published")),
    )
    .limit(1);
  const p = rows[0];
  if (!p) return null;

  const tagMap = await attachTagsToPosts([p]);
  return { ...p, tags: tagMap.get(p.id) ?? [] };
}

export async function getRelatedBlogPosts(
  excludePostId: string,
  limit = 3,
): Promise<BlogPostCard[]> {
  const rows = await db
    .select({
      id: blogPosts.id,
      slug: blogPosts.slug,
      title: blogPosts.title,
      excerpt: blogPosts.excerpt,
      coverImageUrl: blogPosts.coverImageUrl,
      publishedAt: blogPosts.publishedAt,
      createdAt: blogPosts.createdAt,
    })
    .from(blogPosts)
    .where(
      and(
        eq(blogPosts.status, "published"),
        ne(blogPosts.id, excludePostId),
      ),
    )
    .orderBy(desc(blogPosts.publishedAt), desc(blogPosts.createdAt))
    .limit(limit);

  const tagMap = await attachTagsToPosts(rows);
  return rows.map((r) => ({ ...r, tags: tagMap.get(r.id) ?? [] }));
}
