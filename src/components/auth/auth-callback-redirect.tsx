"use client";

import { AuthUIContext } from "@neondatabase/auth/react";
import { LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useContext, useEffect, useRef, useState } from "react";

export function AuthCallbackRedirect({ redirectTo }: { redirectTo: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const isRedirecting = useRef(false);
  const {
    hooks: { useIsRestoring, useSession },
    onSessionChange,
    persistClient,
  } = useContext(AuthUIContext);
  const isRestoring = useIsRestoring?.() ?? false;
  const { refetch } = useSession();

  const completeRedirect = useCallback(async () => {
    try {
      setError(null);
      await refetch?.();
      await onSessionChange?.();
      router.refresh();
      router.replace(redirectTo);
    } catch {
      setError("Autentificarea a pornit, dar redirecționarea nu a reușit. Reîncearcă.");
      isRedirecting.current = false;
    }
  }, [onSessionChange, redirectTo, refetch, router]);

  useEffect(() => {
    if (isRedirecting.current) return;
    if (persistClient && isRestoring) return;

    isRedirecting.current = true;
    const timeout = window.setTimeout(() => {
      void completeRedirect();
    }, 0);

    return () => window.clearTimeout(timeout);
  }, [completeRedirect, isRestoring, persistClient]);

  if (error) {
    return <p className="text-sm text-rose-600">{error}</p>;
  }

  return (
    <div className="flex items-center gap-3 text-sm font-semibold text-[var(--color-primary)]">
      <LoaderCircle className="h-4 w-4 animate-spin" />
      <span>Se autentifică...</span>
    </div>
  );
}
