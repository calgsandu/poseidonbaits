import Link from "next/link";
import { BlogCard } from "@/components/blog/blog-card";
import { getPublishedBlogPosts } from "@/lib/db/queries";

export const metadata = {
  title: "Blog — Poseidon Baits",
  description:
    "Capturi, competiții, ghiduri și noutăți din lumea pescuitului la crap. Povești reale, sfaturi practice, comunitate Poseidon Baits.",
};

export default async function BlogIndexPage() {
  let posts: Awaited<ReturnType<typeof getPublishedBlogPosts>> = [];
  try {
    posts = await getPublishedBlogPosts(24);
  } catch {
    // DB unreachable — render empty state.
  }

  const [featured, ...rest] = posts;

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
          {posts.length > 0 && (
            <p className="text-sm text-[var(--color-text-muted)]">
              {posts.length} {posts.length === 1 ? "articol" : "articole"}
            </p>
          )}
        </header>

        {posts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-black/10 bg-white py-16 text-center">
            <p className="font-display text-xl uppercase tracking-wide">
              În curând
            </p>
            <p className="mt-2 text-sm text-[var(--color-text-muted)]">
              Pregătim primele articole. Revino mai târziu.
            </p>
          </div>
        ) : (
          <>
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
        )}
      </div>
    </div>
  );
}
