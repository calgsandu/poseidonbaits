"use client";

import { useEffect } from "react";
import Link from "next/link";
import {
  unstable_isUnrecognizedActionError as isOutdatedPage,
  useRouter,
} from "next/navigation";
import { MessagePage } from "@/components/ui/message-page";
import { SITE } from "@/lib/constants";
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
    <MessagePage
      title={outdated ? "Site-ul tocmai s-a actualizat" : "Ceva nu a mers"}
      action={
        <>
          <button
            type="button"
            onClick={outdated ? () => window.location.reload() : reset}
            className="btn btn-primary"
          >
            {outdated ? "Reîncarcă pagina" : "Încearcă din nou"}
          </button>
          <Link href="/" className="btn btn-line">
            Prima pagină
          </Link>
        </>
      }
    >
      {outdated ? (
        "Pagina era deschisă dinainte de actualizare. Reîncarc-o și încearcă din nou."
      ) : (
        <>
          Pagina nu s-a putut încărca. Încearcă din nou, iar dacă tot nu merge,
          sună-ne la{" "}
          <a href={SITE.phoneHref} className="whitespace-nowrap font-bold">
            {SITE.phone}
          </a>
          .
        </>
      )}
      {error.digest && (
        <span className="mt-2 block text-sm text-[var(--color-text-muted)]">
          Cod pentru noi: {error.digest}
        </span>
      )}
    </MessagePage>
  );
}
