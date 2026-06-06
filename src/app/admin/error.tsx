"use client";

import { useEffect } from "react";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("admin error", error);
  }, [error]);

  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="text-xl font-semibold text-[var(--color-primary)]">
        Eroare în panoul de administrare
      </h1>
      <p className="max-w-md text-sm text-[var(--color-primary)]/70">
        Operațiunea nu a putut fi finalizată. Încearcă din nou.
      </p>
      {error.digest ? (
        <p className="text-xs text-[var(--color-primary)]/40">
          Cod referință: {error.digest}
        </p>
      ) : null}
      <button
        type="button"
        onClick={reset}
        className="rounded-lg bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[var(--color-primary-hover)]"
      >
        Încearcă din nou
      </button>
    </div>
  );
}
