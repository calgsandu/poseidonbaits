"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getRedirectTarget } from "@/lib/navigation-error";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();
  const redirectTarget = getRedirectTarget(error);

  useEffect(() => {
    if (redirectTarget) {
      if (redirectTarget.replace) router.replace(redirectTarget.url);
      else router.push(redirectTarget.url);
      return;
    }
    console.error("admin error", error);
  }, [error, redirectTarget, router]);

  if (redirectTarget) return null;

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
