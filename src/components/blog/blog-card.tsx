import Image from "next/image";
import Link from "next/link";
import type { BlogPostCard } from "@/lib/db/queries";

const PLACEHOLDER = "/backgroundcategorii.png";

function formatDate(d: Date | null) {
  const when = d ?? new Date();
  return when.toLocaleDateString("ro-RO", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

type Variant = "default" | "featured";

export function BlogCard({
  post,
  variant = "default",
}: {
  post: BlogPostCard;
  variant?: Variant;
}) {
  const href = `/blog/${post.slug}`;
  if (variant === "featured") {
    return (
      <article className="group relative overflow-hidden rounded-3xl bg-[var(--color-primary-dark)] text-white shadow-xl lg:grid lg:grid-cols-5">
        <Link
          href={href}
          className="relative block aspect-[16/10] overflow-hidden lg:col-span-3 lg:aspect-auto"
        >
          <Image
            src={post.coverImageUrl ?? PLACEHOLDER}
            alt={post.title}
            fill
            sizes="(min-width: 1024px) 60vw, 100vw"
            className="object-cover transition duration-500 group-hover:scale-105"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent lg:bg-gradient-to-r lg:from-[var(--color-primary-dark)] lg:via-transparent lg:to-transparent" />
        </Link>
        <div className="flex flex-col justify-center gap-4 p-6 sm:p-10 lg:col-span-2">
          <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-widest text-[var(--color-secondary)]">
            <span>{formatDate(post.publishedAt ?? post.createdAt)}</span>
            {post.tags.slice(0, 2).map((t) => (
              <span
                key={t.slug}
                className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-bold text-white"
              >
                {t.name}
              </span>
            ))}
          </div>
          <h2 className="font-display text-3xl uppercase leading-tight tracking-wide break-words sm:text-4xl [overflow-wrap:anywhere]">
            <Link href={href} className="transition hover:text-[var(--color-secondary)]">
              {post.title}
            </Link>
          </h2>
          {post.excerpt && (
            <p className="text-sm leading-relaxed text-white/80 break-words sm:text-base [overflow-wrap:anywhere]">
              {post.excerpt}
            </p>
          )}
          <Link
            href={href}
            className="inline-flex w-fit items-center gap-2 rounded-full bg-[var(--color-secondary)] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[var(--color-primary)] transition hover:bg-white"
          >
            Citește articolul →
          </Link>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl bg-white text-[var(--color-primary)] shadow-sm ring-1 ring-black/5 transition hover:-translate-y-1 hover:shadow-xl">
      <Link href={href} className="relative block aspect-[16/10] overflow-hidden">
        <Image
          src={post.coverImageUrl ?? PLACEHOLDER}
          alt={post.title}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition duration-500 group-hover:scale-105"
        />
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-widest text-[var(--color-text-muted)]">
          <span>{formatDate(post.publishedAt ?? post.createdAt)}</span>
          {post.tags.slice(0, 2).map((t) => (
            <span
              key={t.slug}
              className="rounded-full bg-[var(--color-surface)] px-2 py-0.5 text-[10px] font-bold text-[var(--color-primary)]"
            >
              {t.name}
            </span>
          ))}
        </div>
        <h3 className="font-display text-xl uppercase leading-tight tracking-wide line-clamp-2 break-words [overflow-wrap:anywhere]">
          <Link href={href} className="transition hover:text-[var(--color-secondary)]">
            {post.title}
          </Link>
        </h3>
        {post.excerpt && (
          <p className="text-sm leading-relaxed text-[var(--color-text-muted)] line-clamp-3 break-words [overflow-wrap:anywhere]">
            {post.excerpt}
          </p>
        )}
        <Link
          href={href}
          className="mt-auto text-xs font-bold uppercase tracking-wider text-[var(--color-primary)] transition hover:text-[var(--color-secondary)]"
        >
          Citește mai mult →
        </Link>
      </div>
    </article>
  );
}
