import type { CategoryProductCard } from "@/lib/db/queries";

export type ProductCardData = {
  id: string;
  slug: string;
  name: string;
  category: string;
  variantInfo?: string;
  price: number;
  /** The photo fits several prices: shown as "de la". */
  priceFrom?: boolean;
  compareAtPrice?: number;
  image: string;
  isNew?: boolean;
  discountLabel?: string;
  weight?: string;
  /** Opens the product on this variant. */
  variantId?: string;
};

export function toCardData(
  p: Omit<CategoryProductCard, "isFeatured" | "createdAt" | "priceFrom"> & {
    priceFrom?: boolean;
  },
  fallbackCategory = "",
): ProductCardData {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    category: p.categoryName ?? fallbackCategory,
    variantInfo: p.weight ?? undefined,
    price: p.basePrice,
    priceFrom: p.priceFrom,
    compareAtPrice: p.compareAtPrice ?? undefined,
    image: p.imageUrl ?? "/backgroundcategorii.webp",
    isNew: p.isNew,
    discountLabel: p.promotionLabel ?? undefined,
    weight: p.weight ?? undefined,
    variantId: p.variantId,
  };
}
