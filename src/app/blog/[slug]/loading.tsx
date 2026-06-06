export default function BlogPostLoading() {
  return (
    <div className="bg-[var(--color-surface)] text-[var(--color-primary)]">
      <article className="mx-auto max-w-4xl px-4 py-10 lg:px-6 lg:py-14">
        <div className="mb-6 h-3 w-56 animate-pulse rounded bg-[var(--color-primary)]/10" />
        <header className="mb-8">
          <div className="mb-4 h-3 w-40 animate-pulse rounded bg-[var(--color-primary)]/10" />
          <div className="h-12 w-4/5 animate-pulse rounded bg-[var(--color-primary)]/10" />
          <div className="mt-3 h-12 w-3/5 animate-pulse rounded bg-[var(--color-primary)]/10" />
          <div className="mt-5 h-5 w-full animate-pulse rounded bg-[var(--color-primary)]/10" />
          <div className="mt-2 h-5 w-4/5 animate-pulse rounded bg-[var(--color-primary)]/10" />
        </header>

        <div className="mb-10 aspect-[16/9] animate-pulse rounded-2xl bg-[var(--color-primary)]/10" />

        <div className="space-y-4">
          {Array.from({ length: 7 }).map((_, i) => (
            <div
              key={i}
              className="h-4 animate-pulse rounded bg-[var(--color-primary)]/10"
              style={{ width: `${i % 3 === 0 ? 92 : i % 3 === 1 ? 100 : 76}%` }}
            />
          ))}
        </div>
      </article>
    </div>
  );
}
