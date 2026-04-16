import { HeroSection } from "@/components/home/hero-section";
import { CategoryShowcase } from "@/components/home/category-showcase";
import { BestSellers } from "@/components/home/best-sellers";
import { PromoCard } from "@/components/home/promo-card";
import { CatchesGallery } from "@/components/home/catches-gallery";

export default function Home() {
  return (
    <div className="bg-white text-[var(--color-primary)]">
      <HeroSection />
      <BestSellers />
      <PromoCard />
      <CategoryShowcase />
      <CatchesGallery />
    </div>
  );
}
