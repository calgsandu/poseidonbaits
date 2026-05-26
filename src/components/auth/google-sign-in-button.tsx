"use client";

import { useState, useTransition } from "react";
import { GoogleIcon } from "@neondatabase/auth/react";
import { authClient } from "@/lib/auth/client";

export function GoogleSignInButton({ callbackURL }: { callbackURL: string }) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSignIn = () => {
    setError(null);

    startTransition(async () => {
      try {
        const result = await authClient.signIn.social({
          callbackURL,
          provider: "google",
        });

        if (result.error) {
          setError(
            "Autentificarea cu Google nu a putut fi pornită. Încearcă din nou.",
          );
        }
      } catch {
        setError(
          "Nu ne putem conecta la Google. Verifică conexiunea și încearcă din nou.",
        );
      }
    });
  };

  return (
    <div>
      <button
        type="button"
        onClick={handleSignIn}
        disabled={isPending}
        className="inline-flex h-12 w-full items-center justify-center gap-3 rounded-full border border-black/10 bg-white px-4 text-sm font-semibold text-[var(--color-primary)] transition hover:border-[var(--color-primary-light)] hover:bg-[var(--color-surface)] disabled:cursor-not-allowed disabled:opacity-70"
      >
        <GoogleIcon className="h-5 w-5" />
        {isPending ? "Se autentifică..." : "Continuă cu Google"}
      </button>

      {error ? (
        <p className="mt-3 text-sm text-rose-600">{error}</p>
      ) : null}
    </div>
  );
}
