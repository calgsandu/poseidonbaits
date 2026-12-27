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
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/autentificare?loggedOut=1");
    });
  };

  return (
    <button
      type="button"
      onClick={handleSignOut}
      disabled={isPending}
      className={className ?? "btn btn-line"}
    >
      <LogOut className="h-4 w-4" />
      {isPending ? "Se închide..." : label}
    </button>
  );
}
