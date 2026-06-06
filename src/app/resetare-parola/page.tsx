import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { noIndexMetadata } from "@/lib/seo";

export const metadata = {
  title: "Resetare parolă",
  ...noIndexMetadata,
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
  const token =
    typeof query.token === "string" && query.token.length > 0
      ? query.token
      : null;

  return (
    <AuthShell
      title={token ? "Parolă nouă" : "Recuperează parola"}
      subtitle={
        token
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
      {token ? <ResetPasswordForm token={token} /> : <ForgotPasswordForm />}
    </AuthShell>
  );
}
