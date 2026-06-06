"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { NeonAuthUIProvider } from "@neondatabase/auth/react";
import { authClient } from "@/lib/auth/client";
import { authLocalization } from "@/lib/auth/localization";

type NeonAuthUIProviderProps = React.ComponentProps<typeof NeonAuthUIProvider>;

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const providerAuthClient =
    authClient as unknown as NeonAuthUIProviderProps["authClient"];

  return (
    <NeonAuthUIProvider
      Link={Link}
      authClient={providerAuthClient}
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
