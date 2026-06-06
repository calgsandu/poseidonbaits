import Link from "next/link";

export default function NotFound() {
  return (
    <div className="bg-[var(--color-surface)] text-[var(--color-primary)]">
      <div className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center">
        <p className="font-display text-6xl tracking-wide text-[var(--color-primary)]/30">
          404
        </p>
        <h1 className="font-display mt-4 text-2xl uppercase tracking-wide">
          Pagina nu a fost găsită
        </h1>
        <p className="mt-3 max-w-md text-[15px] leading-relaxed text-[var(--color-primary)]/70">
          Linkul accesat nu mai există sau a fost mutat. Verifică adresa sau
          întoarce-te la magazin.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="rounded-xl bg-[var(--color-primary)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[var(--color-primary-hover)]"
          >
            Acasă
          </Link>
          <Link
            href="/magazin"
            className="rounded-xl px-5 py-3 text-sm font-semibold text-[var(--color-primary)] ring-1 ring-[var(--color-primary)]/20 transition hover:bg-[var(--color-primary)]/5"
          >
            Mergi la magazin
          </Link>
        </div>
      </div>
    </div>
  );
}
