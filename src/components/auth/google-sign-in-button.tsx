"use client";

import { useState, useTransition } from "react";
import { GoogleIcon } from "@neondatabase/auth/react";
import { Notice } from "@/components/ui/notice";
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
        className="btn btn-line h-12 w-full text-base sm:h-14 sm:text-[17px]"
      >
        <GoogleIcon className="h-5 w-5" />
        {isPending ? "Deschidem Google..." : "Continuă cu Google"}
      </button>

      {error && (
        <Notice kind="error" className="mt-3">
          {error}
        </Notice>
      )}
    </div>
  );
}
