"use client";

import { useEffect } from "react";
import {
  unstable_isUnrecognizedActionError as isOutdatedPage,
  useRouter,
} from "next/navigation";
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
  // The page was opened before a deploy; only a real reload can fix that.
  const outdated = isOutdatedPage(error);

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
        {outdated ? "Site-ul a fost actualizat" : "Eroare în panoul de administrare"}
      </h1>
      <p className="max-w-md text-sm text-[var(--color-primary)]/70">
        {outdated
          ? "Pagina era deschisă dinainte de actualizare, iar ultima modificare nu s-a salvat. Reîncarcă pagina și încearcă din nou."
          : "Operațiunea nu a putut fi finalizată. Încearcă din nou."}
      </p>
      {error.digest ? (
        <p className="text-xs text-[var(--color-primary)]/40">
          Cod referință: {error.digest}
        </p>
      ) : null}
      <button
        type="button"
        onClick={outdated ? () => window.location.reload() : reset}
        className="rounded-lg bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[var(--color-primary-hover)]"
      >
        {outdated ? "Reîncarcă pagina" : "Încearcă din nou"}
      </button>
    </div>
  );
}
