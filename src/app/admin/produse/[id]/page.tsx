import { requireAdmin } from "@/lib/auth/helpers";
import { asc, desc, eq, inArray } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import {
  categories,
  categoryOptionTypes,
  productImageOptionValues,
  productImages,
  productVariantOptions,
  productVariants,
  products,
  variantOptionTypes,
  variantOptionValues,
} from "@/lib/db/schema";
import { ProductForm } from "@/components/admin/product-form";
import {
  ProductVariants,
  type ExistingVariant,
} from "@/components/admin/product-variants";
import { Card, PageHeader } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;

  const [product] = await db
    .select()
    .from(products)
    .where(eq(products.id, id))
    .limit(1);
  if (!product) notFound();

  const cats = await db
    .select({ id: categories.id, name: categories.name })
    .from(categories)
    .orderBy(asc(categories.name));

  const imageRows = await db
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
    .orderBy(
      desc(productImages.isPrimary),
      asc(productImages.sortOrder),
      asc(productImages.id),
    );

  const imageIds = imageRows.map((image) => image.id);
  const imageOptionRows =
    imageIds.length === 0
      ? []
      : await db
          .select({
            imageId: productImageOptionValues.imageId,
            optionTypeId: productImageOptionValues.optionTypeId,
            optionValueId: productImageOptionValues.optionValueId,
          })
          .from(productImageOptionValues)
          .where(inArray(productImageOptionValues.imageId, imageIds));

  const images = imageRows.map((image) => ({
    ...image,
    optionValues: imageOptionRows
      .filter((row) => row.imageId === image.id)
      .map(({ optionTypeId, optionValueId }) => ({
        optionTypeId,
        optionValueId,
      })),
  }));

  type AdminOptionType = {
    id: number;
    name: string;
    values: { id: number; value: string }[];
  };
  // Toate tipurile categoriei — necesare ca să poți crea prima variantă.
  let optionTypes: AdminOptionType[] = [];
  // Doar valorile folosite deja de variantele produsului — pentru regulile de imagini.
  let imageOptionTypes: AdminOptionType[] = [];

  if (product.categoryId) {
    const typeRows = await db
      .select({
        id: variantOptionTypes.id,
        name: variantOptionTypes.name,
      })
      .from(categoryOptionTypes)
      .innerJoin(
        variantOptionTypes,
        eq(categoryOptionTypes.optionTypeId, variantOptionTypes.id),
      )
      .where(eq(categoryOptionTypes.categoryId, product.categoryId))
      .orderBy(asc(categoryOptionTypes.sortOrder));

    if (typeRows.length) {
      const typeIds = typeRows.map((t) => t.id);
      const valueRows = await db
        .select()
        .from(variantOptionValues)
        .where(inArray(variantOptionValues.optionTypeId, typeIds))
        .orderBy(
          asc(variantOptionValues.sortOrder),
          asc(variantOptionValues.value),
        );
      // Valorile care apar în variantele acestui produs (doar pt. imagini).
      const usedValueRows = await db
        .select({ optionValueId: productVariantOptions.optionValueId })
        .from(productVariantOptions)
        .innerJoin(
          productVariants,
          eq(productVariantOptions.variantId, productVariants.id),
        )
        .where(eq(productVariants.productId, product.id));
      const usedValueIds = new Set(
        usedValueRows.map((row) => row.optionValueId),
      );
      optionTypes = typeRows.map((t) => ({
        id: t.id,
        name: t.name,
        values: valueRows
          .filter((v) => v.optionTypeId === t.id)
          .map((v) => ({ id: v.id, value: v.value })),
      }));
      imageOptionTypes = optionTypes
        .map((t) => ({
          ...t,
          values: t.values.filter((v) => usedValueIds.has(v.id)),
        }))
        .filter((t) => t.values.length > 0);
    }
  }

  const variantRows = await db
    .select()
    .from(productVariants)
    .where(eq(productVariants.productId, product.id))
    .orderBy(asc(productVariants.sortOrder));

  let variants: ExistingVariant[] = [];
  if (variantRows.length) {
    const variantIds = variantRows.map((v) => v.id);
    const assignments = await db
      .select({
        variantId: productVariantOptions.variantId,
        optionTypeId: productVariantOptions.optionTypeId,
        optionValueId: productVariantOptions.optionValueId,
        typeName: variantOptionTypes.name,
        valueText: variantOptionValues.value,
      })
      .from(productVariantOptions)
      .innerJoin(
        variantOptionTypes,
        eq(productVariantOptions.optionTypeId, variantOptionTypes.id),
      )
      .innerJoin(
        variantOptionValues,
        eq(productVariantOptions.optionValueId, variantOptionValues.id),
      )
      .where(inArray(productVariantOptions.variantId, variantIds));

    variants = variantRows.map((v) => ({
      id: v.id,
      sku: v.sku,
      price: v.price,
      stock: v.stock,
      isActive: v.isActive,
      options: assignments
        .filter((a) => a.variantId === v.id)
        .map((a) => ({
          optionTypeId: a.optionTypeId,
          optionValueId: a.optionValueId,
          label: `${a.typeName}: ${a.valueText}`,
        })),
    }));
  }

  return (
    <div className="space-y-6">
      <PageHeader title={product.name} description="Editează produsul și variantele." />

      <Card>
        <ProductForm
          mode="edit"
          id={product.id}
          categories={cats}
          images={images}
          imageOptionTypes={imageOptionTypes}
          hasVariants={variants.some((v) => v.isActive)}
          initialValues={{
            name: product.name,
            slug: product.slug,
            description: product.description ?? "",
            categoryId: product.categoryId ?? "",
            basePrice: Number(product.basePrice),
            compareAtPrice: product.compareAtPrice
              ? Number(product.compareAtPrice)
              : "",
            weight: product.weight ?? "",
            isActive: product.isActive,
            isFeatured: product.isFeatured,
            isNew: product.isNew,
            isPromotion: product.isPromotion,
            promotionLabel: product.promotionLabel ?? "",
            promotionDescription: product.promotionDescription ?? "",
            sortOrder: product.sortOrder,
            seoTitle: product.seoTitle ?? "",
            seoDescription: product.seoDescription ?? "",
          }}
        />
      </Card>

      <ProductVariants
        productId={product.id}
        basePrice={product.basePrice}
        optionTypes={optionTypes}
        variants={variants}
      />
    </div>
  );
}
