import { AuthCallbackRedirect } from "@/components/auth/auth-callback-redirect";
import { getSafeRedirectPath } from "@/lib/auth/redirects";
import { noIndexMetadata } from "@/lib/seo";

export const metadata = {
  title: "Procesare autentificare",
  ...noIndexMetadata,
};

type CallbackSearchParams = Promise<{
  next?: string;
}>;

export default async function CallbackPage({
  searchParams,
}: {
  searchParams: CallbackSearchParams;
}) {
  const query = await searchParams;
  const redirectTo = getSafeRedirectPath(query.next);

  return (
    <section className="mx-auto max-w-xl px-4 pb-32 pt-24 text-center lg:pb-48 lg:pt-36">
      <h1 className="page-title">Intrăm în cont</h1>
      <div className="mt-5 flex justify-center">
        <AuthCallbackRedirect redirectTo={redirectTo} />
      </div>
    </section>
  );
}
