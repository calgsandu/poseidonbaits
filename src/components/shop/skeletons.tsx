export function SkeletonBox({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-[color:color-mix(in_srgb,var(--color-primary)_8%,transparent)] ${className}`}
    />
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col">
      <div className="aspect-square w-full animate-pulse rounded-2xl bg-[var(--water-sky)]" />
      <SkeletonBox className="mt-3 h-6 w-4/5" />
      <SkeletonBox className="mt-2 h-3 w-1/2" />
      <SkeletonBox className="mt-4 h-7 w-24" />
      <SkeletonBox className="mt-2.5 h-[46px] w-full" />
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-4 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function ListingSkeleton() {
  return (
    <div className="pb-24">
      <div className="h-52 bg-gradient-to-b from-[var(--water-mid)] to-[var(--water-bed)] lg:h-[21rem]" />
      <div className="mx-auto grid max-w-7xl gap-6 px-4 pt-6 lg:grid-cols-[14.5rem_minmax(0,1fr)] lg:gap-10 lg:px-6 lg:pt-10">
        <SkeletonBox className="h-12 lg:h-96" />
        <ProductGridSkeleton />
      </div>
    </div>
  );
}

export function ProductDetailSkeleton() {
  return (
    <div className="grid gap-7 lg:grid-cols-[1.08fr_1fr] lg:gap-14">
      <div className="-mx-4 aspect-square animate-pulse bg-[var(--water-sky)] sm:mx-0 sm:rounded-2xl" />
      <div className="flex flex-col gap-5">
        <SkeletonBox className="h-4 w-24" />
        <SkeletonBox className="h-16 w-4/5" />
        <SkeletonBox className="h-14 w-40" />
        <SkeletonBox className="h-12 w-3/4" />
        <SkeletonBox className="h-14 w-full" />
      </div>
    </div>
  );
}

export function CartViewSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_23rem] lg:gap-14">
      <div className="grid gap-5">
        {[0, 1, 2].map((i) => (
          <SkeletonBox key={i} className="h-28 w-full" />
        ))}
      </div>
      <SkeletonBox className="h-72" />
    </div>
  );
}

/** Any plain page: a title and whatever comes under it. */
export function PageSkeleton({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-14 lg:px-6 lg:pb-32 lg:pt-20">
      <SkeletonBox className="mb-8 h-14 w-72 max-w-full" />
      {children}
    </div>
  );
}
