export default function AccountLoading() {
  return (
    <div className="min-h-[calc(100vh-11rem)] bg-[var(--color-surface)] text-[var(--color-primary)]">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 lg:px-6 lg:py-14">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 animate-pulse rounded-2xl bg-[var(--color-primary)]/10" />
            <div>
              <div className="h-3 w-28 animate-pulse rounded bg-[var(--color-primary)]/10" />
              <div className="mt-3 h-9 w-56 animate-pulse rounded bg-[var(--color-primary)]/10" />
            </div>
          </div>
          <div className="h-11 w-44 animate-pulse rounded-full bg-[var(--color-primary)]/10" />
        </header>

        {Array.from({ length: 2 }).map((_, i) => (
          <section
            key={i}
            className="rounded-[2rem] border border-black/5 bg-white p-6 shadow-sm sm:p-7"
          >
            <div className="h-3 w-32 animate-pulse rounded bg-[var(--color-primary)]/10" />
            <div className="mt-3 h-8 w-56 animate-pulse rounded bg-[var(--color-primary)]/10" />
            <div className="mt-4 h-4 w-full max-w-2xl animate-pulse rounded bg-[var(--color-primary)]/10" />
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {Array.from({ length: i === 0 ? 3 : 6 }).map((_, j) => (
                <div
                  key={j}
                  className="h-11 animate-pulse rounded-xl bg-[var(--color-primary)]/10"
                />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
