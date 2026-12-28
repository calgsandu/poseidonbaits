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
      title="Fă-ți cont"
      subtitle="Vezi pe unde e comanda ta și nu mai scrii adresa de fiecare dată."
      footer={
        <>
          Ai deja cont?{" "}
          <Link
            href={buildAuthHref("/autentificare", redirectTo)}
            className="font-bold underline underline-offset-4"
          >
            Intră în cont
          </Link>
        </>
      }
    >
      <RegisterForm callbackURL={callbackURL} redirectTo={redirectTo} />
    </AuthShell>
  );
}
