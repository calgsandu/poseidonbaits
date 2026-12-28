export default function CatchesLoading() {
  return (
    <div>
      <div className="mx-auto max-w-7xl px-4 pb-16 pt-6 lg:px-6 lg:pt-10">
        <div className="mb-4 h-3 w-40 animate-pulse rounded bg-[var(--color-primary)]/10" />
        <div className="mb-8 h-11 w-72 animate-pulse rounded bg-[var(--color-primary)]/10" />
        <div className="grid gap-9 sm:grid-cols-2 sm:gap-5 lg:gap-6">
          {Array.from({ length: 2 }).map((_, i) => (
            <div
              key={i}
              className="aspect-[4/3] animate-pulse rounded-2xl bg-[var(--color-primary)]/10 sm:aspect-[4/5]"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
