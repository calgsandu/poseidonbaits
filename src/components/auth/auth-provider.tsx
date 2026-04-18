"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { NeonAuthUIProvider } from "@neondatabase/auth/react";
import { authClient } from "@/lib/auth/client";
import { authLocalization } from "@/lib/auth/localization";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  return (
    <NeonAuthUIProvider
      Link={Link}
      authClient={authClient}
      credentials={{ forgotPassword: true }}
      localization={authLocalization}
      navigate={(href) => router.push(href)}
      onSessionChange={() => router.refresh()}
      redirectTo="/cont"
      replace={(href) => router.replace(href)}
      social={{ providers: ["google"] }}
    >
      {children}
    </NeonAuthUIProvider>
  );
}
