export const dynamic = "force-dynamic";

import Link from "next/link";
import { cache, Suspense } from "react";
import { BlogCard } from "@/components/blog/blog-card";
import { BaitScene } from "@/components/home/bait-scene";
import { BestSellers } from "@/components/home/best-sellers";
import { CatchStrip } from "@/components/home/catch-strip";
import { CategoryMosaic } from "@/components/home/category-mosaic";
import { CatchStripFallback, Hero } from "@/components/home/hero";
import { Palmares } from "@/components/home/palmares";
import { PromoBand } from "@/components/home/promo-band";
import { ProductGridSkeleton } from "@/components/shop/skeletons";
import {
  getFeaturedCatches,
  getFeaturedProducts,
  getFirstPromotionProduct,
  getPublishedBlogPosts,
  getVisibleCategories,
} from "@/lib/db/queries";
import { getAboutExtras } from "@/lib/db/site-pages";

// A section whose data cannot be read is left out; the rest of the page stays.
const orNull = <T,>(promise: Promise<T>) => promise.catch(() => null);

const getRootCategories = cache(async () =>
  ((await orNull(getVisibleCategories())) ?? []).filter((c) => c.parentId === null),
);

async function Catches() {
  const catches = (await orNull(getFeaturedCatches(6))) ?? [];
  return <CatchStrip catches={catches} />;
}

async function Baits() {
  return <BaitScene categories={await getRootCategories()} />;
}

async function FeaturedProducts() {
  return <BestSellers products={(await orNull(getFeaturedProducts(8))) ?? []} />;
}

async function Promotion() {
  const product = await orNull(getFirstPromotionProduct());
  return product && <PromoBand product={product} />;
}

async function Categories() {
  return <CategoryMosaic categories={await getRootCategories()} />;
}

async function Results() {
  const about = await orNull(getAboutExtras());
  return about && <Palmares timeline={about.timeline} />;
}

async function LatestPosts() {
  const posts = (await orNull(getPublishedBlogPosts(3))) ?? [];
  if (posts.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 pt-14 lg:px-6 lg:pt-20">
      <div className="mb-6 flex items-end justify-between gap-4">
        <h2 className="section-title">De pe baltă</h2>
        <Link
          href="/blog"
          className="whitespace-nowrap pb-0.5 text-[15px] font-semibold underline decoration-[var(--color-secondary)] decoration-2 underline-offset-[6px] hover:decoration-[var(--color-primary)]"
        >
          Tot blogul
        </Link>
      </div>
      <div className="grid gap-x-4 gap-y-8 sm:grid-cols-3">
        {posts.map((post) => (
          <BlogCard key={post.id} post={post} />
        ))}
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <div className="pb-24 lg:pb-32">
      <Hero>
        <Suspense fallback={<CatchStripFallback />}>
          <Catches />
        </Suspense>
      </Hero>
      <Suspense fallback={<div className="h-[30rem] bg-[var(--water-mid)]" />}>
        <Baits />
      </Suspense>
      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 pt-14 lg:px-6 lg:pt-20">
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
        <Results />
      </Suspense>
      <Suspense>
        <LatestPosts />
      </Suspense>
    </div>
  );
}
