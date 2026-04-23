export const dynamic = "force-dynamic";

import { HeroSection } from "@/components/home/hero-section";
import { CategoryShowcase } from "@/components/home/category-showcase";
import { BestSellers } from "@/components/home/best-sellers";
import { PromoCard } from "@/components/home/promo-card";
import { CatchesGallery } from "@/components/home/catches-gallery";
import {
  getFeaturedCatches,
  getFeaturedProducts,
  getFirstPromotionProduct,
  getVisibleCategories,
  type CategoryProductCard,
  type GalleryCatch,
  type PromotionProduct,
  type VisibleCategory,
} from "@/lib/db/queries";

export default async function Home() {
  let categories: VisibleCategory[] = [];
  let featured: CategoryProductCard[] = [];
  let promotion: PromotionProduct | null = null;
  let catches: GalleryCatch[] = [];

  try {
    [categories, featured, promotion, catches] = await Promise.all([
      getVisibleCategories(),
      getFeaturedProducts(8),
      getFirstPromotionProduct(),
      getFeaturedCatches(3),
    ]);
  } catch {
    // DB unreachable — render homepage without DB-backed sections.
  }

  return (
    <div className="bg-white text-[var(--color-primary)]">
      <HeroSection />
      <BestSellers products={featured} />
      <PromoCard product={promotion} />
      <CategoryShowcase
        categories={categories.filter((c) => c.parentId === null).slice(0, 6)}
      />
      <CatchesGallery catches={catches} />
    </div>
  );
}
