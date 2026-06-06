import Link from "next/link";
import type { Metadata } from "next";
import { Suspense } from "react";
import { BlogCard } from "@/components/blog/blog-card";
import { getPublishedBlogPosts } from "@/lib/db/queries";
import { canonical, openGraph, twitter } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Capturi, competiții, ghiduri și noutăți din lumea pescuitului la crap. Povești reale, sfaturi practice, comunitate Poseidon Baits.",
  alternates: canonical("/blog"),
  openGraph: openGraph("/blog", {
    title: "Blog Poseidon Baits",
    description:
      "Capturi, competiții, ghiduri și noutăți din lumea pescuitului la crap.",
  }),
  twitter: {
    ...twitter,
    title: "Blog Poseidon Baits",
    description:
      "Capturi, competiții, ghiduri și noutăți din lumea pescuitului la crap.",
  },
};

function BlogPostsFallback() {
  return (
    <>
      <div className="mb-10 overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-black/5 lg:grid lg:grid-cols-5">
        <div className="aspect-[16/10] animate-pulse bg-[var(--color-primary)]/10 lg:col-span-3 lg:aspect-auto" />
        <div className="flex flex-col gap-4 p-6 sm:p-10 lg:col-span-2">
          <div className="h-3 w-32 animate-pulse rounded bg-[var(--color-primary)]/10" />
          <div className="h-9 w-4/5 animate-pulse rounded bg-[var(--color-primary)]/10" />
          <div className="h-4 w-full animate-pulse rounded bg-[var(--color-primary)]/10" />
          <div className="h-4 w-3/4 animate-pulse rounded bg-[var(--color-primary)]/10" />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5"
          >
            <div className="aspect-[16/10] animate-pulse bg-[var(--color-primary)]/10" />
            <div className="space-y-3 p-5">
              <div className="h-3 w-28 animate-pulse rounded bg-[var(--color-primary)]/10" />
              <div className="h-6 w-4/5 animate-pulse rounded bg-[var(--color-primary)]/10" />
              <div className="h-4 w-full animate-pulse rounded bg-[var(--color-primary)]/10" />
              <div className="h-4 w-3/5 animate-pulse rounded bg-[var(--color-primary)]/10" />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

async function BlogPostsSection() {
  let posts: Awaited<ReturnType<typeof getPublishedBlogPosts>> = [];
  try {
    posts = await getPublishedBlogPosts(24);
  } catch {
    // DB unreachable — render empty state.
  }

  const [featured, ...rest] = posts;

  if (posts.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-black/10 bg-white py-16 text-center">
        <p className="font-display text-xl uppercase tracking-wide">
          În curând
        </p>
        <p className="mt-2 text-sm text-[var(--color-text-muted)]">
          Pregătim primele articole. Revino mai târziu.
        </p>
      </div>
    );
  }

  return (
    <>
      <p className="mb-4 text-right text-sm text-[var(--color-text-muted)]">
        {posts.length} {posts.length === 1 ? "articol" : "articole"}
      </p>
      {featured && (
        <div className="mb-10">
          <BlogCard post={featured} variant="featured" />
        </div>
      )}
      {rest.length > 0 && (
        <div className="motion-reveal-list grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((post) => (
            <BlogCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </>
  );
}

export default function BlogIndexPage() {
  return (
    <div className="bg-[var(--color-surface)] text-[var(--color-primary)]">
      <div className="mx-auto max-w-7xl px-4 py-10 lg:px-6 lg:py-14">
        <nav className="mb-4 text-xs uppercase tracking-wider text-[var(--color-text-muted)]">
          <Link href="/" className="hover:text-[var(--color-primary)]">
            Acasă
          </Link>
          <span className="mx-2">/</span>
          <span>Blog</span>
        </nav>

        <header className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-4xl uppercase leading-none tracking-wide sm:text-5xl">
              Blog Poseidon Baits
            </h1>
            <p className="mt-3 max-w-2xl text-sm text-[var(--color-text-muted)]">
              Capturi ale clienților, relatări de la competiții, ghiduri practice
              despre nadă și echipament, lansări de produse. Scriem pentru pescari, de pescari.
            </p>
          </div>
        </header>

        <Suspense fallback={<BlogPostsFallback />}>
          <BlogPostsSection />
        </Suspense>
      </div>
    </div>
  );
}
