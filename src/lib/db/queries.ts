import { and, asc, desc, eq, gte, inArray, lte, sql } from "drizzle-orm";
import { db } from "./index";
import {
  categories,
  categoryOptionTypes,
  productImages,
  productVariantOptions,
  productVariants,
  products,
  variantOptionTypes,
  variantOptionValues,
} from "./schema";

export type VisibleCategory = {
  id: number;
  name: string;
  slug: string;
  imageUrl: string | null;
  description: string | null;
  sortOrder: number;
};

export async function getVisibleCategories(): Promise<VisibleCategory[]> {
  const rows = await db
    .select({
      id: categories.id,
      name: categories.name,
      slug: categories.slug,
      imageUrl: categories.imageUrl,
      description: categories.description,
      sortOrder: categories.sortOrder,
    })
    .from(categories)
    .where(eq(categories.isVisible, true))
    .orderBy(asc(categories.sortOrder), asc(categories.name));
  return rows;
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
  categoryId: number,
): Promise<CategoryFilterType[]> {
  const typeRows = await db
    .select({
      typeId: variantOptionTypes.id,
      typeName: variantOptionTypes.name,
      typeSlug: variantOptionTypes.slug,
      sortOrder: categoryOptionTypes.sortOrder,
    })
    .from(categoryOptionTypes)
    .innerJoin(
      variantOptionTypes,
      eq(variantOptionTypes.id, categoryOptionTypes.optionTypeId),
    )
    .where(eq(categoryOptionTypes.categoryId, categoryId))
    .orderBy(asc(categoryOptionTypes.sortOrder), asc(variantOptionTypes.name));

  if (typeRows.length === 0) return [];

  const typeIds = typeRows.map((t) => t.typeId);
  const valueRows = await db
    .select({
      id: variantOptionValues.id,
      value: variantOptionValues.value,
      sortOrder: variantOptionValues.sortOrder,
      optionTypeId: variantOptionValues.optionTypeId,
    })
    .from(variantOptionValues)
    .where(inArray(variantOptionValues.optionTypeId, typeIds))
    .orderBy(asc(variantOptionValues.sortOrder), asc(variantOptionValues.value));

  return typeRows.map((t) => ({
    typeId: t.typeId,
    typeName: t.typeName,
    typeSlug: t.typeSlug,
    values: valueRows
      .filter((v) => v.optionTypeId === t.typeId)
      .map(({ id, value, sortOrder }) => ({ id, value, sortOrder })),
  }));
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
  basePrice: number;
  compareAtPrice: number | null;
  isNew: boolean;
  isFeatured: boolean;
  promotionLabel: string | null;
  weight: string | null;
  imageUrl: string | null;
  createdAt: Date;
};

export async function getProductsByCategory(
  categoryId: number,
  filters: CategoryProductFilters = {},
): Promise<{ items: CategoryProductCard[]; total: number }> {
  const {
    priceMin,
    priceMax,
    optionValueIdsByType = {},
    sort = "featured",
    page = 1,
    pageSize = 24,
  } = filters;

  const conds = [
    eq(products.categoryId, categoryId),
    eq(products.isActive, true),
  ];
  if (typeof priceMin === "number") {
    conds.push(gte(products.basePrice, priceMin.toString()));
  }
  if (typeof priceMax === "number") {
    conds.push(lte(products.basePrice, priceMax.toString()));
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
        return [asc(products.basePrice), asc(products.name)];
      case "price-desc":
        return [desc(products.basePrice), asc(products.name)];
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

  const totalRows = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(products)
    .where(where);
  const total = totalRows[0]?.count ?? 0;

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
      basePrice: products.basePrice,
      compareAtPrice: products.compareAtPrice,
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

  const items: CategoryProductCard[] = rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    name: r.name,
    categoryName: r.categoryName,
    basePrice: Number(r.basePrice),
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

export async function getCategoryPriceBounds(categoryId: number) {
  const rows = await db
    .select({
      minPrice: sql<string | null>`min(${products.basePrice})`,
      maxPrice: sql<string | null>`max(${products.basePrice})`,
    })
    .from(products)
    .where(
      and(eq(products.categoryId, categoryId), eq(products.isActive, true)),
    );
  const min = rows[0]?.minPrice ? Number(rows[0].minPrice) : 0;
  const max = rows[0]?.maxPrice ? Number(rows[0].maxPrice) : 0;
  return { min, max };
}
