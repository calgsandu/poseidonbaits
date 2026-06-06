import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";
import { getSessionReadOnly } from "@/lib/auth/server";
import { buildAuthHref, getSafeRedirectPath } from "@/lib/auth/redirects";
import { noIndexMetadata } from "@/lib/seo";

export const metadata = {
  title: "Înregistrare",
  ...noIndexMetadata,
};
export const dynamic = "force-dynamic";

type RegisterSearchParams = Promise<{
  next?: string;
}>;

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: RegisterSearchParams;
}) {
  const { data: session } = await getSessionReadOnly();
  if (session?.user) {
    redirect("/cont");
  }

  const query = await searchParams;
  const redirectTo = getSafeRedirectPath(query.next);
  const callbackURL = buildAuthHref("/callback", redirectTo);

  return (
    <AuthShell
      title="Creează cont"
      subtitle="Salvează favoritele și urmărește comenzile mai ușor."
      footer={
        <>
          Ai deja cont?{" "}
          <Link
            href={buildAuthHref("/autentificare", redirectTo)}
            className="font-semibold text-[var(--color-secondary)] hover:underline"
          >
            Autentifică-te
          </Link>
        </>
      }
    >
      <RegisterForm callbackURL={callbackURL} redirectTo={redirectTo} />
    </AuthShell>
  );
}
