import Link from "next/link";
import { SITE } from "@/lib/constants";

type LegalSection = {
  title: string;
  body: React.ReactNode;
};

export function LegalPage({
  title,
  description,
  updatedAt,
  sections,
}: {
  title: string;
  description: string;
  updatedAt: string;
  sections: LegalSection[];
}) {
  return (
    <div className="bg-[var(--color-surface)] text-[var(--color-primary)]">
      <div className="mx-auto max-w-4xl px-4 py-12 lg:px-6 lg:py-16">
        <div className="mb-8">
          <Link
            href="/"
            className="text-sm font-semibold text-[var(--color-primary-light)] hover:text-[var(--color-primary)]"
          >
            Inapoi la magazin
          </Link>
          <h1 className="font-display mt-4 text-4xl uppercase tracking-wide sm:text-5xl">
            {title}
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-[var(--color-text-muted)]">
            {description}
          </p>
          <p className="mt-3 text-sm text-[var(--color-text-soft)]">
            Ultima actualizare: {updatedAt}
          </p>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5 sm:p-8">
          <div className="rounded-xl bg-[var(--color-surface)] p-4 text-sm leading-6 text-[var(--color-text-muted)]">
            <p>
              Aceste documente sunt pregatite pentru {SITE.legalName}. Inainte de
              publicarea finala, completeaza datele juridice lipsa si cere o
              revizie de la un jurist local.
            </p>
          </div>

          <div className="mt-8 space-y-8">
            {sections.map((section) => (
              <section key={section.title}>
                <h2 className="font-display text-xl uppercase tracking-wide">
                  {section.title}
                </h2>
                <div className="mt-3 space-y-3 text-sm leading-7 text-[var(--color-text-muted)] sm:text-base">
                  {section.body}
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function LegalList({ items }: { items: React.ReactNode[] }) {
  return (
    <ul className="list-disc space-y-2 pl-5">
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  );
}
