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
    ? "Contul a fost creat. Te poți autentifica acum."
    : query.loggedOut
      ? "Te-ai deconectat cu succes."
      : null;

  return (
    <AuthShell
      title="Bine ai revenit"
      subtitle="Intră în cont pentru a-ți vedea comenzile și favoritele."
      footer={
        <>
          Nu ai cont?{" "}
          <Link
            href={buildAuthHref("/inregistrare", redirectTo)}
            className="font-semibold text-[var(--color-secondary)] hover:underline"
          >
            Creează unul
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
