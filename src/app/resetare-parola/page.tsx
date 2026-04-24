import Link from "next/link";
import { AuthView } from "@neondatabase/auth/react";
import { AuthShell } from "@/components/auth/auth-shell";

export const metadata = {
  title: "Resetare parolă — Poseidon Baits",
};

type ResetSearchParams = Promise<{
  token?: string;
}>;

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: ResetSearchParams;
}) {
  const query = await searchParams;
  const hasToken = typeof query.token === "string" && query.token.length > 0;

  return (
    <AuthShell
      title={hasToken ? "Parolă nouă" : "Recuperează parola"}
      subtitle={
        hasToken
          ? "Alege o parolă nouă pentru contul tău."
          : "Îți trimitem un link de resetare pe email."
      }
      footer={
        <>
          Ți-ai amintit parola?{" "}
          <Link
            href="/autentificare"
            className="font-semibold text-[var(--color-secondary)] hover:underline"
          >
            Autentifică-te
          </Link>
        </>
      }
    >
      <div className="[&_.w-full]:max-w-none [&_[data-slot='card']]:border-0 [&_[data-slot='card']]:shadow-none [&_[data-slot='card']]:p-0">
        <AuthView path={hasToken ? "reset-password" : "forgot-password"} />
      </div>
    </AuthShell>
  );
}
