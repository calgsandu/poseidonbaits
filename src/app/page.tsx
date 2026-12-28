export const dynamic = "force-dynamic";

import { Suspense } from "react";
import { BlogCard } from "@/components/blog/blog-card";
import { BestSellers } from "@/components/home/best-sellers";
import { CatchesGallery } from "@/components/home/catches-gallery";
import { CategoryShowcase } from "@/components/home/category-showcase";
import { HeroSection } from "@/components/home/hero-section";
import { Palmares } from "@/components/home/palmares";
import { PromoCard } from "@/components/home/promo-card";
import { withPhotoShapes } from "@/lib/catch-photos";
import { HomePartnerStores } from "@/components/partners/partner-stores";
import { ProductGridSkeleton } from "@/components/shop/skeletons";
import { SectionHead } from "@/components/ui/section-head";
import {
  getFeaturedCatches,
  getFeaturedProducts,
  getFirstPromotionProduct,
  getPublishedBlogPosts,
  getVisibleCategories,
} from "@/lib/db/queries";
import { getAboutExtras, getPartnerStores } from "@/lib/db/site-pages";

// A section whose data cannot be read is left out; the rest of the page stays.
const orNull = <T,>(promise: Promise<T>) => promise.catch(() => null);

async function Catches() {
  const catches = await orNull(getFeaturedCatches(3).then(withPhotoShapes));
  return catches && <CatchesGallery catches={catches} />;
}

async function FeaturedProducts() {
  return <BestSellers products={(await orNull(getFeaturedProducts(8))) ?? []} />;
}

async function Promotion() {
  const product = await orNull(getFirstPromotionProduct());
  return product && <PromoCard product={product} />;
}

async function Categories() {
  const categories = (await orNull(getVisibleCategories())) ?? [];
  return (
    <CategoryShowcase
      categories={categories.filter((c) => c.parentId === null).slice(0, 6)}
    />
  );
}

async function Results() {
  const about = await orNull(getAboutExtras());
  return about && <Palmares timeline={about.timeline} cover={about.photos[0]} />;
}

async function Stores() {
  return <HomePartnerStores stores={(await orNull(getPartnerStores())) ?? []} />;
}

async function LatestPosts() {
  const posts = (await orNull(getPublishedBlogPosts(3))) ?? [];
  if (posts.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 pt-10 sm:pt-14 lg:px-6 lg:pt-20">
      <SectionHead title="Noutăți de pe blog" href="/blog" action="Tot blogul" />
      <div className="grid gap-4 sm:grid-cols-3">
        {posts.map((post) => (
          <BlogCard key={post.id} post={post} />
        ))}
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <div className="bg-white pb-16 lg:pb-20">
      <HeroSection />
      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 pt-10 sm:pt-14 lg:px-6 lg:pt-20">
            <ProductGridSkeleton count={8} />
          </div>
        }
      >
        <FeaturedProducts />
      </Suspense>
      <Suspense>
        <Promotion />
      </Suspense>
      <Suspense>
        <Categories />
      </Suspense>
      <Suspense>
        <Catches />
      </Suspense>
      <Suspense>
        <Results />
      </Suspense>
      <Suspense>
        <Stores />
      </Suspense>
      <Suspense>
        <LatestPosts />
      </Suspense>
    </div>
  );
}
