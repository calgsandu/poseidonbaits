import {
  ProductDetailSkeleton,
  ProductGridSkeleton,
} from "@/components/shop/skeletons";

export default function ProductLoading() {
  return (
    <div className="bg-[var(--color-surface)] text-[var(--color-primary)]">
      <div className="relative mx-auto max-w-7xl px-4 py-8 lg:px-6 lg:py-12">
        <div className="mb-6 h-3 w-64 animate-pulse rounded bg-[color:color-mix(in_srgb,var(--color-primary)_8%,transparent)]" />
        <ProductDetailSkeleton />
        <section className="mt-16">
          <div className="mb-6 h-8 w-72 animate-pulse rounded bg-[color:color-mix(in_srgb,var(--color-primary)_8%,transparent)]" />
          <ProductGridSkeleton count={4} />
        </section>
      </div>
    </div>
  );
}
