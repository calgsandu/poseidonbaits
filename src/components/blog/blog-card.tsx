import Image from "next/image";
import Link from "next/link";
import type { BlogPostCard } from "@/lib/db/queries";
import { formatDate } from "@/lib/format";

/** A post without its own photo gets the brand water, not a stock picture. */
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
        className={`flex items-center justify-center bg-gradient-to-b from-[var(--water-top)] to-[var(--water-bed)] ${className}`}
      >
        <Image src="/logosecundar.webp" alt="" width={400} height={152} className="h-auto w-2/5 opacity-80" />
      </span>
    );
  }
  return (
    <span className={`block overflow-hidden bg-[var(--water-sky)] ${className}`}>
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
    <article className="group relative flex flex-col">
      <BlogCover
        url={post.coverImageUrl}
        alt=""
        sizes="(min-width: 640px) 33vw, 100vw"
        className="relative aspect-[4/3] rounded-2xl"
      />
      <h3 className="font-display mt-4 text-[1.7rem] uppercase leading-[1] [overflow-wrap:anywhere] line-clamp-3">
        <Link
          href={`/blog/${post.slug}`}
          className="after:absolute after:inset-0 after:content-[''] group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4"
        >
          {post.title}
        </Link>
      </h3>
      {post.excerpt && (
        <p className="mt-2 line-clamp-2 text-[15px] leading-relaxed text-[var(--color-primary)]/80 [overflow-wrap:anywhere]">
          {post.excerpt}
        </p>
      )}
      <p className="mt-2 text-sm text-[var(--color-text-muted)]">
        {formatDate(post.publishedAt ?? post.createdAt)}
      </p>
    </article>
  );
}
