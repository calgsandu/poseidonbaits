function BlogCardSkeleton({ featured = false }: { featured?: boolean }) {
  if (featured) {
    return (
      <article className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-black/5 lg:grid lg:grid-cols-5">
        <div className="aspect-[16/10] animate-pulse bg-[var(--color-primary)]/10 lg:col-span-3 lg:aspect-auto" />
        <div className="flex flex-col gap-4 p-6 sm:p-10 lg:col-span-2">
          <div className="h-3 w-32 animate-pulse rounded bg-[var(--color-primary)]/10" />
          <div className="h-9 w-4/5 animate-pulse rounded bg-[var(--color-primary)]/10" />
          <div className="h-4 w-full animate-pulse rounded bg-[var(--color-primary)]/10" />
          <div className="h-4 w-3/4 animate-pulse rounded bg-[var(--color-primary)]/10" />
          <div className="mt-3 h-10 w-40 animate-pulse rounded-full bg-[var(--color-primary)]/10" />
        </div>
      </article>
    );
  }

  return (
    <article className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
      <div className="aspect-[16/10] animate-pulse bg-[var(--color-primary)]/10" />
      <div className="flex flex-col gap-3 p-5">
        <div className="h-3 w-28 animate-pulse rounded bg-[var(--color-primary)]/10" />
        <div className="h-6 w-4/5 animate-pulse rounded bg-[var(--color-primary)]/10" />
        <div className="h-4 w-full animate-pulse rounded bg-[var(--color-primary)]/10" />
        <div className="h-4 w-3/5 animate-pulse rounded bg-[var(--color-primary)]/10" />
      </div>
    </article>
  );
}

export default function BlogLoading() {
  return (
    <div className="bg-[var(--color-surface)] text-[var(--color-primary)]">
      <div className="mx-auto max-w-7xl px-4 py-10 lg:px-6 lg:py-14">
        <div className="mb-4 h-3 w-40 animate-pulse rounded bg-[var(--color-primary)]/10" />
        <div className="mb-10 max-w-2xl">
          <div className="h-11 w-72 animate-pulse rounded bg-[var(--color-primary)]/10" />
          <div className="mt-4 h-4 w-full animate-pulse rounded bg-[var(--color-primary)]/10" />
          <div className="mt-2 h-4 w-4/5 animate-pulse rounded bg-[var(--color-primary)]/10" />
        </div>

        <div className="mb-10">
          <BlogCardSkeleton featured />
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <BlogCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
