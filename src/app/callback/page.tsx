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
    <section className="flex min-h-[calc(100vh-11rem)] items-center justify-center bg-[linear-gradient(180deg,#01243b_0%,#023757_100%)] px-4 py-12">
      <div className="w-full max-w-lg rounded-[2rem] border border-white/10 bg-white p-8 text-[var(--color-primary)] shadow-2xl shadow-black/20">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--color-primary-light)]">
          Poseidon Baits
        </p>
        <h1 className="mt-3 font-display text-4xl uppercase tracking-[0.04em]">
          Finalizăm autentificarea
        </h1>
        <p className="mt-3 text-sm leading-6 text-[var(--color-text-muted)]">
          Verificăm sesiunea și te redirecționăm imediat către contul tău.
        </p>

        <div className="mt-6">
          <AuthCallbackRedirect redirectTo={redirectTo} />
        </div>
      </div>
    </section>
  );
}
