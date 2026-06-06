export const dynamic = "force-dynamic";

import { Suspense } from "react";
import { HeroSection } from "@/components/home/hero-section";
import { CategoryShowcase } from "@/components/home/category-showcase";
import { BestSellers } from "@/components/home/best-sellers";
import { PromoCard } from "@/components/home/promo-card";
import { CatchesGallery } from "@/components/home/catches-gallery";
import { ProductGridSkeleton } from "@/components/shop/skeletons";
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

function BestSellersFallback() {
  return (
    <section className="mx-auto max-w-7xl px-4 pb-4 pt-14 lg:px-6 lg:pb-5">
      <div className="mb-8">
        <div className="h-3 w-36 animate-pulse rounded bg-[var(--color-primary)]/10" />
        <div className="mt-3 h-9 w-64 animate-pulse rounded bg-[var(--color-primary)]/10" />
      </div>
      <ProductGridSkeleton count={8} />
    </section>
  );
}

function PromoFallback() {
  return (
    <section className="mx-auto max-w-7xl px-4 pb-8 pt-4 lg:px-6 lg:pt-5">
      <div className="grid min-h-[340px] overflow-hidden rounded-3xl bg-white ring-1 ring-[var(--color-primary)]/10 lg:grid-cols-2">
        <div className="flex flex-col justify-center gap-4 p-6 sm:p-10">
          <div className="h-8 w-40 animate-pulse rounded-full bg-[var(--color-primary)]/10" />
          <div className="h-12 w-4/5 animate-pulse rounded bg-[var(--color-primary)]/10" />
          <div className="h-4 w-full max-w-md animate-pulse rounded bg-[var(--color-primary)]/10" />
          <div className="h-4 w-3/5 animate-pulse rounded bg-[var(--color-primary)]/10" />
          <div className="mt-3 h-14 w-36 animate-pulse rounded bg-[var(--color-primary)]/10" />
        </div>
        <div className="hidden p-8 lg:block">
          <div className="h-full min-h-[280px] animate-pulse rounded-2xl bg-[var(--color-primary)]/10" />
        </div>
      </div>
    </section>
  );
}

function CategoryShowcaseFallback() {
  return (
    <section className="bg-[var(--color-primary)] py-14">
      <div className="mx-auto max-w-7xl px-4 lg:px-6">
        <div className="mb-8">
          <div className="h-3 w-32 animate-pulse rounded bg-white/20" />
          <div className="mt-3 h-9 w-72 animate-pulse rounded bg-white/20" />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="aspect-[4/5] animate-pulse rounded-2xl bg-white/15 sm:aspect-square"
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function CatchesFallback() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-14 lg:px-6">
      <div className="mb-8">
        <div className="h-3 w-40 animate-pulse rounded bg-[var(--color-primary)]/10" />
        <div className="mt-3 h-9 w-64 animate-pulse rounded bg-[var(--color-primary)]/10" />
      </div>
      <div className="grid gap-3 sm:gap-4 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="aspect-[4/5] animate-pulse rounded-2xl bg-[var(--color-primary)]/10 lg:aspect-[3/4]"
          />
        ))}
      </div>
    </section>
  );
}

async function BestSellersSection() {
  let featured: CategoryProductCard[] = [];
  try {
    featured = await getFeaturedProducts(8);
  } catch {
    return null;
  }

  return <BestSellers products={featured} />;
}

async function PromoSection() {
  let promotion: PromotionProduct | null = null;
  try {
    promotion = await getFirstPromotionProduct();
  } catch {
    return null;
  }

  return <PromoCard product={promotion} />;
}

async function CategoryShowcaseSection() {
  let categories: VisibleCategory[] = [];
  try {
    categories = await getVisibleCategories();
  } catch {
    return null;
  }

  return (
    <CategoryShowcase
      categories={categories.filter((c) => c.parentId === null).slice(0, 6)}
    />
  );
}

async function CatchesGallerySection() {
  let catches: GalleryCatch[] = [];
  try {
    catches = await getFeaturedCatches(3);
  } catch {
    return null;
  }

  return <CatchesGallery catches={catches} />;
}

export default function Home() {
  return (
    <div className="bg-white text-[var(--color-primary)]">
      <HeroSection />
      <Suspense fallback={<BestSellersFallback />}>
        <BestSellersSection />
      </Suspense>
      <Suspense fallback={<PromoFallback />}>
        <PromoSection />
      </Suspense>
      <Suspense fallback={<CategoryShowcaseFallback />}>
        <CategoryShowcaseSection />
      </Suspense>
      <Suspense fallback={<CatchesFallback />}>
        <CatchesGallerySection />
      </Suspense>
    </div>
  );
}
