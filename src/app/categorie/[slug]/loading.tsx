import { ProductGridSkeleton } from "@/components/shop/skeletons";

export default function CategorieLoading() {
  return (
    <div className="bg-[var(--color-surface)] text-[var(--color-primary)]">
      <div className="mx-auto max-w-7xl px-4 py-10 lg:px-6 lg:py-14">
        <div className="mb-4 h-3 w-40 animate-pulse rounded bg-[color:color-mix(in_srgb,var(--color-primary)_8%,transparent)]" />
        <div className="mb-8 h-10 w-72 animate-pulse rounded-lg bg-[color:color-mix(in_srgb,var(--color-primary)_8%,transparent)]" />
        <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
          <aside className="hidden lg:flex lg:flex-col lg:gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-xl bg-[color:color-mix(in_srgb,var(--color-primary)_8%,transparent)]"
              />
            ))}
          </aside>
          <ProductGridSkeleton count={12} />
        </div>
      </div>
    </div>
  );
}
