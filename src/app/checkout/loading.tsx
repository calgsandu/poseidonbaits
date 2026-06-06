export default function CheckoutLoading() {
  return (
    <div className="bg-[var(--color-surface)] text-[var(--color-primary)]">
      <div className="mx-auto max-w-7xl px-4 py-10 lg:px-6 lg:py-14">
        <div className="h-11 w-80 animate-pulse rounded bg-[var(--color-primary)]/10" />
        <div className="mt-3 h-4 w-96 max-w-full animate-pulse rounded bg-[var(--color-primary)]/10" />

        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 sm:p-6">
            <div className="h-6 w-48 animate-pulse rounded bg-[var(--color-primary)]/10" />
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="h-11 animate-pulse rounded-xl bg-[var(--color-primary)]/10"
                />
              ))}
            </div>
            <div className="mt-5 h-24 animate-pulse rounded-xl bg-[var(--color-primary)]/10" />
          </div>

          <aside className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
            <div className="h-6 w-40 animate-pulse rounded bg-[var(--color-primary)]/10" />
            <div className="mt-5 space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex gap-3">
                  <div className="h-16 w-16 animate-pulse rounded-xl bg-[var(--color-primary)]/10" />
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="h-4 w-4/5 animate-pulse rounded bg-[var(--color-primary)]/10" />
                    <div className="h-3 w-2/5 animate-pulse rounded bg-[var(--color-primary)]/10" />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 h-12 animate-pulse rounded-full bg-[var(--color-primary)]/10" />
          </aside>
        </div>
      </div>
    </div>
  );
}
