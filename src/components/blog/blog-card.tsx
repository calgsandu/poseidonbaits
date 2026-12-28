import Image from "next/image";
import Link from "next/link";
import type { BlogPostCard } from "@/lib/db/queries";
import { formatDate } from "@/lib/format";

/** A post without its own photo gets our logo, not a stock picture. */
export function BlogCover({
  url,
  alt,
  sizes,
  priority = false,
  className = "",
}: {
  url: string | null;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  if (!url?.startsWith("http")) {
    return (
      <span
        className={`flex items-center justify-center bg-[var(--color-surface)] ${className}`}
      >
        <Image
          src="/logo.webp"
          alt=""
          width={240}
          height={293}
          className="h-1/2 w-auto"
        />
      </span>
    );
  }
  return (
    <span
      className={`block overflow-hidden bg-[var(--color-surface)] ${className}`}
    >
      <Image
        src={url}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className="motion-image object-cover group-hover:scale-[1.02]"
      />
    </span>
  );
}

export function BlogCard({ post }: { post: BlogPostCard }) {
  return (
    <article className="group relative grid grid-cols-[8rem_1fr] items-center gap-x-4 sm:block">
      <BlogCover
        url={post.coverImageUrl}
        alt=""
        sizes="(min-width: 640px) 33vw, 8rem"
        className="relative aspect-[4/3] rounded-xl sm:rounded-2xl"
      />
      <div>
        <h3 className="font-display text-xl uppercase sm:mt-4 sm:text-[1.7rem] leading-[1] [overflow-wrap:anywhere] line-clamp-3">
          <Link
            href={`/blog/${post.slug}`}
            className="after:absolute after:inset-0 after:content-[''] group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4"
          >
            {post.title}
          </Link>
        </h3>
        {post.excerpt && (
          <p className="mt-2 line-clamp-2 text-[15px] max-sm:hidden leading-relaxed text-[var(--color-primary)]/80 [overflow-wrap:anywhere]">
            {post.excerpt}
          </p>
        )}
        <p className="mt-1.5 text-[13px] text-[var(--color-text-muted)] sm:mt-2 sm:text-sm">
          {formatDate(post.publishedAt ?? post.createdAt)}
        </p>
      </div>
    </article>
  );
}
