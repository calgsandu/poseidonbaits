"use client";

import { LogOut } from "lucide-react";
import { useTransition } from "react";
import { authClient } from "@/lib/auth/client";

export function SignOutButton({
  className,
  label = "Ieșire din cont",
}: {
  className?: string;
  label?: string;
}) {
  const [isPending, startTransition] = useTransition();

  const handleSignOut = () => {
    startTransition(async () => {
      try {
        await authClient.signOut();
      } catch (error) {
        console.error("signOut failed", error);
      }
      // Hard navigation guarantees a clean, fully reloaded anonymous state and
      // can never throw into a React error boundary (unlike router.refresh).
      window.location.assign("/autentificare?loggedOut=1");
    });
  };

  return (
    <button
      type="button"
      onClick={handleSignOut}
      disabled={isPending}
      className={
        className ??
        "motion-press inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-sm font-semibold text-rose-600 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
      }
    >
      <LogOut className="h-4 w-4" />
      {isPending ? "Se închide..." : label}
    </button>
  );
}
