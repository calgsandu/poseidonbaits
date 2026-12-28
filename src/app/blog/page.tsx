import Link from "next/link";
import type { Metadata } from "next";
import { Suspense } from "react";
import { BlogCard, BlogCover } from "@/components/blog/blog-card";
import { BlogGridSkeleton } from "@/components/blog/blog-skeleton";
import { EmptyState, PageHeader } from "@/components/ui/page-header";
import { getPublishedBlogPosts, type BlogPostCard } from "@/lib/db/queries";
import { formatDate } from "@/lib/format";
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

/** The newest post gets the room, the rest follow in a grid. */
function LeadPost({ post }: { post: BlogPostCard }) {
  return (
    <article className="group relative mb-8 grid items-center gap-3 sm:mb-12 sm:gap-5 lg:mb-16 lg:grid-cols-[1.45fr_1fr] lg:gap-12">
      <BlogCover
        url={post.coverImageUrl}
        alt=""
        priority
        sizes="(min-width: 1024px) 760px, 100vw"
        className="relative aspect-[4/3] rounded-2xl lg:aspect-[3/2]"
      />
      <div>
        <p className="text-[15px] text-[var(--color-text-muted)]">
          {formatDate(post.publishedAt ?? post.createdAt)}
        </p>
        <h2 className="font-display mt-1 text-[1.75rem] uppercase sm:mt-2 sm:text-5xl leading-[1] [overflow-wrap:anywhere] lg:text-6xl">
          <Link
            href={`/blog/${post.slug}`}
            className="after:absolute after:inset-0 after:content-[''] group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4"
          >
            {post.title}
          </Link>
        </h2>
        {post.excerpt && (
          <p className="mt-2.5 line-clamp-3 sm:mt-4 sm:line-clamp-4 text-[15px] sm:text-[17px] leading-relaxed [overflow-wrap:anywhere]">
            {post.excerpt}
          </p>
        )}
      </div>
    </article>
  );
}

async function BlogPostsSection() {
  let posts: BlogPostCard[] = [];
  try {
    posts = await getPublishedBlogPosts(24);
  } catch {
    // DB unreachable: render the empty state.
  }
  const [lead, ...rest] = posts;
  if (!lead) return <EmptyState title="Primele articole vin în curând" />;

  return (
    <>
      <LeadPost post={lead} />
      <div className="grid gap-x-5 gap-y-5 sm:gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((post) => (
          <BlogCard key={post.id} post={post} />
        ))}
      </div>
    </>
  );
}

export default function BlogIndexPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 lg:px-6 lg:pb-32">
      <PageHeader crumbs={[{ label: "Blog" }]} title="Blog">
        Partide, concursuri și ce am învățat despre nadă.
      </PageHeader>
      <Suspense fallback={<BlogGridSkeleton count={6} />}>
        <BlogPostsSection />
      </Suspense>
    </div>
  );
}
