"use client";

import { useEffect } from "react";
import Link from "next/link";
import {
  unstable_isUnrecognizedActionError as isOutdatedPage,
  useRouter,
} from "next/navigation";
import { getRedirectTarget } from "@/lib/navigation-error";

export default function Error({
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
      // A redirect() from a Server Component bubbled into this boundary
      // (nested under client chrome). Honor it instead of showing an error.
      if (redirectTarget.replace) router.replace(redirectTarget.url);
      else router.push(redirectTarget.url);
      return;
    }
    // Log for diagnostics; never render raw error details to the user.
    console.error("app error", error);
  }, [error, redirectTarget, router]);

  if (redirectTarget) return null;

  return (
    <div className="bg-[var(--color-surface)] text-[var(--color-primary)]">
      <div className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center">
        <h1 className="font-display text-2xl uppercase tracking-wide">
          {outdated ? "Site-ul a fost actualizat" : "A apărut o eroare"}
        </h1>
        <p className="mt-3 max-w-md text-[15px] leading-relaxed text-[var(--color-primary)]/70">
          {outdated
            ? "Pagina era deschisă dinainte de actualizare. Reîncarc-o și încearcă din nou."
            : "Ceva nu a funcționat. Încearcă din nou, iar dacă problema persistă contactează-ne."}
        </p>
        {error.digest ? (
          <p className="mt-2 text-xs text-[var(--color-primary)]/40">
            Cod referință: {error.digest}
          </p>
        ) : null}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={outdated ? () => window.location.reload() : reset}
            className="rounded-xl bg-[var(--color-primary)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[var(--color-primary-hover)]"
          >
            {outdated ? "Reîncarcă pagina" : "Încearcă din nou"}
          </button>
          <Link
            href="/"
            className="rounded-xl px-5 py-3 text-sm font-semibold text-[var(--color-primary)] ring-1 ring-[var(--color-primary)]/20 transition hover:bg-[var(--color-primary)]/5"
          >
            Acasă
          </Link>
        </div>
      </div>
    </div>
  );
}
