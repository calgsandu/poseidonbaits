import { HeroSection } from "@/components/home/hero-section";
import { CategoryShowcase } from "@/components/home/category-showcase";
import { BestSellers } from "@/components/home/best-sellers";
import { PromoCard } from "@/components/home/promo-card";
import { CatchesGallery } from "@/components/home/catches-gallery";
import { getVisibleCategories, type VisibleCategory } from "@/lib/db/queries";

export default async function Home() {
  let categories: VisibleCategory[] = [];
  try {
    categories = await getVisibleCategories();
  } catch {
    // DB unreachable — render homepage without showcase.
  }

  return (
    <div className="bg-white text-[var(--color-primary)]">
      <HeroSection />
      <BestSellers />
      <PromoCard />
      <CategoryShowcase categories={categories.slice(0, 6)} />
      <CatchesGallery />
    </div>
  );
}
