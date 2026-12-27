import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { getSessionReadOnly } from "@/lib/auth/server";
import { buildAuthHref, getSafeRedirectPath } from "@/lib/auth/redirects";
import { noIndexMetadata } from "@/lib/seo";

export const metadata = {
  title: "Autentificare",
  ...noIndexMetadata,
};
export const dynamic = "force-dynamic";

type AuthSearchParams = Promise<{
  created?: string;
  loggedOut?: string;
  next?: string;
}>;

export default async function LoginPage({
  searchParams,
}: {
  searchParams: AuthSearchParams;
}) {
  const { data: session } = await getSessionReadOnly();
  if (session?.user) {
    redirect("/cont");
  }

  const query = await searchParams;
  const redirectTo = getSafeRedirectPath(query.next);
  const callbackURL = buildAuthHref("/callback", redirectTo);

  const notice = query.created
    ? "Contul e gata. Intră cu emailul și parola."
    : query.loggedOut
      ? "Ai ieșit din cont."
      : null;

  return (
    <AuthShell
      title="Bine ai revenit"
      subtitle="Intră în cont ca să-ți vezi comenzile."
      footer={
        <>
          Nu ai cont?{" "}
          <Link
            href={buildAuthHref("/inregistrare", redirectTo)}
            className="font-bold underline underline-offset-4"
          >
            Fă-ți unul
          </Link>
        </>
      }
    >
      <LoginForm
        callbackURL={callbackURL}
        notice={notice}
        redirectTo={redirectTo}
      />
    </AuthShell>
  );
}
