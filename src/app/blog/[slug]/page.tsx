import Image from "next/image";
import { notFound } from "next/navigation";
import { cache, Suspense } from "react";
import { BlogCard } from "@/components/blog/blog-card";
import { BlogGridSkeleton } from "@/components/blog/blog-skeleton";
import { JsonLd } from "@/components/seo/json-ld";
import { PageHeader } from "@/components/ui/page-header";
import { RichText } from "@/components/ui/rich-text";
import { formatDate } from "@/lib/format";
import {
  getBlogPostBySlug,
  getRelatedBlogPosts,
} from "@/lib/db/queries";
import { blogToRichHtml } from "@/lib/rich-text";
import {
  absoluteUrl,
  canonical,
  openGraph,
  truncateDescription,
  twitter,
} from "@/lib/seo";

type PageProps = {
  params: Promise<{ slug: string }>;
};

const getCachedBlogPostBySlug = cache(getBlogPostBySlug);

function buildArticleJsonLd(post: NonNullable<Awaited<ReturnType<typeof getBlogPostBySlug>>>) {
  const url = absoluteUrl(`/blog/${post.slug}`);
  const description = truncateDescription(
    post.seoDescription ?? post.excerpt ?? post.content,
    post.title,
  );

  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description,
    image: [absoluteUrl(post.coverImageUrl ?? "/og/poseidon-og.png")],
    datePublished: (post.publishedAt ?? post.createdAt).toISOString(),
    dateModified: post.updatedAt.toISOString(),
    author: {
      "@type": "Organization",
      name: "Poseidon Baits",
    },
    publisher: {
      "@type": "Organization",
      name: "Poseidon Baits",
      logo: {
        "@type": "ImageObject",
        url: absoluteUrl("/icon.png"),
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
  };
}

function buildBlogBreadcrumbJsonLd(post: NonNullable<Awaited<ReturnType<typeof getBlogPostBySlug>>>) {
  const items = [
    { name: "Acasă", url: absoluteUrl("/") },
    { name: "Blog", url: absoluteUrl("/blog") },
    { name: post.title, url: absoluteUrl(`/blog/${post.slug}`) },
  ];

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

async function RelatedPostsSection({ postId }: { postId: string }) {
  const related = await getRelatedBlogPosts(postId, 3);
  if (related.length === 0) return null;

  return (
    <section className="mx-auto mt-16 max-w-7xl px-4 lg:mt-24 lg:px-6">
      <h2 className="section-title mb-6">Citește și</h2>
      <div className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {related.map((p) => (
          <BlogCard key={p.id} post={p} />
        ))}
      </div>
    </section>
  );
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = await getCachedBlogPostBySlug(slug);
  if (!post) notFound();

  return (
    <div className="pb-16 lg:pb-20">
      <JsonLd data={buildArticleJsonLd(post)} />
      <JsonLd data={buildBlogBreadcrumbJsonLd(post)} />
      <article className="mx-auto max-w-[52rem] px-4 lg:px-6">
        <PageHeader
          crumbs={[{ label: "Blog", href: "/blog" }]}
          title={post.title}
        >
          {post.excerpt && (
            <p className="text-xl leading-relaxed [overflow-wrap:anywhere]">{post.excerpt}</p>
          )}
          <p className="mt-3 text-[15px] text-[var(--color-text-muted)]">
            {formatDate(post.publishedAt ?? post.createdAt)}
            {post.tags.length > 0 && `, ${post.tags.map((t) => t.name).join(", ")}`}
          </p>
        </PageHeader>

        {/* The size only reserves space while loading; the photo keeps its own
            shape and a tall one stops at the screen height. */}
        {post.coverImageUrl?.startsWith("http") && (
          <Image
            src={post.coverImageUrl}
            alt={post.title}
            width={1600}
            height={900}
            sizes="(min-width: 832px) 784px, 100vw"
            className="mx-auto mb-10 h-auto max-h-[85vh] w-auto max-w-full rounded-2xl"
            priority
          />
        )}

        <RichText
          value={blogToRichHtml(post.content)}
          className="text-base leading-[1.65] sm:text-[18px] sm:leading-[1.75]"
        />
      </article>

      <Suspense
        fallback={
          <div className="mx-auto mt-20 max-w-7xl px-4 lg:px-6">
            <BlogGridSkeleton />
          </div>
        }
      >
        <RelatedPostsSection postId={post.id} />
      </Suspense>
    </div>
  );
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const post = await getCachedBlogPostBySlug(slug);
  if (!post) return { title: "Articol — Poseidon Baits" };
  const title = post.seoTitle ?? post.title;
  const description = truncateDescription(
    post.seoDescription ?? post.excerpt ?? post.content,
    post.title,
  );
  const image = post.coverImageUrl ?? "/og/poseidon-og.png";

  return {
    title,
    description,
    alternates: canonical(`/blog/${post.slug}`),
    openGraph: openGraph(`/blog/${post.slug}`, {
      title,
      description,
      image,
      type: "article",
    }),
    twitter: {
      ...twitter,
      title,
      description,
      images: [absoluteUrl(image)],
    },
  };
}
