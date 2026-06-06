import { ProductGridSkeleton } from "@/components/shop/skeletons";

export default function WishlistLoading() {
  return (
    <div className="bg-[var(--color-surface)] text-[var(--color-primary)]">
      <div className="mx-auto max-w-7xl px-4 py-10 lg:px-6 lg:py-14">
        <div className="h-11 w-80 max-w-full animate-pulse rounded bg-[var(--color-primary)]/10" />
        <div className="mt-3 h-4 w-96 max-w-full animate-pulse rounded bg-[var(--color-primary)]/10" />
        <div className="mt-8">
          <ProductGridSkeleton count={8} />
        </div>
      </div>
    </div>
  );
}
