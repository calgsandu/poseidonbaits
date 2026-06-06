export default function AccountOrdersLoading() {
  return (
    <div className="min-h-[calc(100vh-11rem)] bg-[var(--color-surface)] text-[var(--color-primary)]">
      <div className="mx-auto max-w-7xl px-4 py-10 lg:px-6 lg:py-14">
        <div className="h-4 w-36 animate-pulse rounded bg-[var(--color-primary)]/10" />
        <div className="mt-6 h-11 w-72 animate-pulse rounded bg-[var(--color-primary)]/10" />
        <div className="mt-3 h-4 w-full max-w-2xl animate-pulse rounded bg-[var(--color-primary)]/10" />

        <div className="mt-8 grid gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <article key={i} className="overflow-hidden rounded-[2rem] bg-white shadow-sm ring-1 ring-black/5">
              <div className="flex flex-col gap-4 border-b border-black/5 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                <div className="h-8 w-56 animate-pulse rounded bg-[var(--color-primary)]/10" />
                <div className="h-7 w-28 animate-pulse rounded-full bg-[var(--color-primary)]/10" />
              </div>
              <div className="space-y-3 p-4 sm:p-6">
                {Array.from({ length: 2 }).map((_, j) => (
                  <div key={j} className="flex gap-3 rounded-2xl bg-[var(--color-surface)] p-3">
                    <div className="h-14 w-14 animate-pulse rounded-xl bg-white" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 w-3/5 animate-pulse rounded bg-[var(--color-primary)]/10" />
                      <div className="h-3 w-2/5 animate-pulse rounded bg-[var(--color-primary)]/10" />
                    </div>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
