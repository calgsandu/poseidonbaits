import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache, Suspense } from "react";
import { BlogCard } from "@/components/blog/blog-card";
import { JsonLd } from "@/components/seo/json-ld";
import {
  getBlogPostBySlug,
  getRelatedBlogPosts,
} from "@/lib/db/queries";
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

const PLACEHOLDER = "/backgroundcategorii.png";
const getCachedBlogPostBySlug = cache(getBlogPostBySlug);

function formatDate(d: Date | null) {
  const when = d ?? new Date();
  return when.toLocaleDateString("ro-RO", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function renderContent(raw: string) {
  const blocks = raw.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  return blocks.map((block, i) => {
    if (block.startsWith("**") && block.endsWith("**") && !block.includes("\n")) {
      return (
        <h2
          key={i}
          className="font-display mt-8 text-2xl uppercase tracking-wide text-[var(--color-primary)]"
        >
          {block.replace(/^\*\*|\*\*$/g, "")}
        </h2>
      );
    }
    if (/^(\d+\.\s|[-•]\s)/m.test(block)) {
      const items = block.split(/\n/).map((l) => l.replace(/^(\d+\.\s|[-•]\s)/, ""));
      const ordered = /^\d+\.\s/.test(block.split(/\n/)[0] ?? "");
      const List = ordered ? "ol" : "ul";
      return (
        <List
          key={i}
          className={`${ordered ? "list-decimal" : "list-disc"} my-4 space-y-1 pl-6 text-[15px] leading-relaxed`}
        >
          {items.map((it, j) => (
            <li key={j}>{renderInline(it)}</li>
          ))}
        </List>
      );
    }
    return (
      <p key={i} className="my-4 text-[15px] leading-relaxed">
        {renderInline(block)}
      </p>
    );
  });
}

function renderInline(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-bold text-[var(--color-primary)]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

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

function RelatedPostsFallback() {
  return (
    <section className="bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 lg:px-6 lg:py-16">
        <div className="mb-6 h-8 w-72 animate-pulse rounded bg-[var(--color-primary)]/10" />
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="overflow-hidden rounded-2xl bg-[var(--color-surface)] shadow-sm ring-1 ring-black/5"
            >
              <div className="aspect-[16/10] animate-pulse bg-[var(--color-primary)]/10" />
              <div className="space-y-3 p-5">
                <div className="h-3 w-28 animate-pulse rounded bg-[var(--color-primary)]/10" />
                <div className="h-6 w-4/5 animate-pulse rounded bg-[var(--color-primary)]/10" />
                <div className="h-4 w-full animate-pulse rounded bg-[var(--color-primary)]/10" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

async function RelatedPostsSection({ postId }: { postId: string }) {
  const related = await getRelatedBlogPosts(postId, 3);

  if (related.length === 0) return null;

  return (
    <section className="bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 lg:px-6 lg:py-16">
        <h2 className="font-display mb-6 text-2xl uppercase tracking-wide sm:text-3xl">
          Articole recomandate
        </h2>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((p) => (
            <BlogCard key={p.id} post={p} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = await getCachedBlogPostBySlug(slug);
  if (!post) notFound();

  return (
    <div className="bg-[var(--color-surface)] text-[var(--color-primary)]">
      <JsonLd data={buildArticleJsonLd(post)} />
      <JsonLd data={buildBlogBreadcrumbJsonLd(post)} />
      <article className="mx-auto max-w-4xl px-4 py-10 lg:px-6 lg:py-14">
        <nav className="mb-6 text-xs uppercase tracking-wider text-[var(--color-text-muted)]">
          <Link href="/" className="hover:text-[var(--color-primary)]">
            Acasă
          </Link>
          <span className="mx-2">/</span>
          <Link href="/blog" className="hover:text-[var(--color-primary)]">
            Blog
          </Link>
          <span className="mx-2">/</span>
          <span className="text-[var(--color-primary)]">{post.title}</span>
        </nav>

        <header className="mb-8">
          <div className="mb-4 flex flex-wrap items-center gap-2 text-xs uppercase tracking-widest text-[var(--color-text-muted)]">
            <span>{formatDate(post.publishedAt ?? post.createdAt)}</span>
            {post.tags.map((t) => (
              <span
                key={t.slug}
                className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-[var(--color-primary)] ring-1 ring-black/10"
              >
                {t.name}
              </span>
            ))}
          </div>
          <h1 className="font-display text-4xl uppercase leading-tight tracking-wide break-words sm:text-5xl [overflow-wrap:anywhere]">
            {post.title}
          </h1>
          {post.excerpt && (
            <p className="mt-4 text-lg leading-relaxed text-[var(--color-text-muted)] break-words [overflow-wrap:anywhere]">
              {post.excerpt}
            </p>
          )}
        </header>

        <div className="relative mb-10 aspect-[16/9] overflow-hidden rounded-2xl bg-white ring-1 ring-black/5">
          <Image
            src={post.coverImageUrl ?? PLACEHOLDER}
            alt={post.title}
            fill
            sizes="(min-width: 1024px) 60vw, 100vw"
            className="object-cover"
            priority
          />
        </div>

        <div className="prose-like overflow-hidden break-words text-[var(--color-primary)]/90 [overflow-wrap:anywhere]">
          {renderContent(post.content)}
        </div>

        <div className="mt-12 border-t border-black/10 pt-6">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[var(--color-primary)] transition hover:text-[var(--color-secondary)]"
          >
            ← Înapoi la blog
          </Link>
        </div>
      </article>

      <Suspense fallback={<RelatedPostsFallback />}>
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
