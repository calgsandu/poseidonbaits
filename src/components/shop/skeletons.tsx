export function SkeletonBox({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-[color:color-mix(in_srgb,var(--color-primary)_8%,transparent)] ${className}`}
    />
  );
}

export function ProductCardSkeleton() {
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
      <div className="aspect-square w-full animate-pulse bg-[var(--color-surface)]" />
      <div className="flex flex-1 flex-col gap-3 p-4">
        <SkeletonBox className="h-3 w-1/3" />
        <SkeletonBox className="h-5 w-4/5" />
        <SkeletonBox className="h-3 w-1/2" />
        <div className="mt-auto flex items-end justify-between gap-3 pt-2">
          <SkeletonBox className="h-7 w-20" />
          <div className="h-9 w-9 animate-pulse rounded-full bg-[color:color-mix(in_srgb,var(--color-primary)_10%,transparent)] sm:h-11 sm:w-11" />
        </div>
      </div>
    </article>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 lg:gap-5 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function ProductDetailSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div className="flex flex-col gap-3">
        <div className="aspect-square w-full animate-pulse rounded-2xl bg-[var(--color-surface)]" />
        <div className="grid grid-cols-4 gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="aspect-square animate-pulse rounded-xl bg-[var(--color-surface)]"
            />
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-4">
        <SkeletonBox className="h-3 w-24" />
        <SkeletonBox className="h-9 w-3/4" />
        <SkeletonBox className="h-4 w-1/2" />
        <SkeletonBox className="h-10 w-32" />
        <div className="flex flex-col gap-2 pt-2">
          <SkeletonBox className="h-3 w-20" />
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <SkeletonBox key={i} className="h-9 w-16" />
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-2 pt-2">
          <SkeletonBox className="h-3 w-20" />
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <SkeletonBox key={i} className="h-9 w-20" />
            ))}
          </div>
        </div>
        <div className="mt-4 flex gap-3">
          <SkeletonBox className="h-12 w-32" />
          <SkeletonBox className="h-12 flex-1" />
        </div>
        <div className="flex flex-col gap-2 pt-6">
          <SkeletonBox className="h-3 w-full" />
          <SkeletonBox className="h-3 w-5/6" />
          <SkeletonBox className="h-3 w-4/6" />
        </div>
      </div>
    </div>
  );
}

export function CartItemSkeleton() {
  return (
    <article className="flex gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5">
      <div className="h-24 w-24 shrink-0 animate-pulse rounded-xl bg-[var(--color-surface)] sm:h-28 sm:w-28" />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <SkeletonBox className="h-3 w-20" />
        <SkeletonBox className="h-5 w-3/4" />
        <SkeletonBox className="h-3 w-1/3" />
        <div className="mt-auto flex items-center justify-between gap-3 pt-2">
          <SkeletonBox className="h-9 w-28" />
          <SkeletonBox className="h-6 w-20" />
        </div>
      </div>
    </article>
  );
}

export function CartViewSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <div className="flex flex-col gap-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <CartItemSkeleton key={i} />
        ))}
      </div>
      <aside className="flex flex-col gap-3 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
        <SkeletonBox className="h-5 w-1/2" />
        <SkeletonBox className="h-4 w-full" />
        <SkeletonBox className="h-4 w-3/4" />
        <SkeletonBox className="h-px w-full" />
        <SkeletonBox className="h-6 w-1/2" />
        <SkeletonBox className="mt-2 h-12 w-full" />
      </aside>
    </div>
  );
}
