import Image from "next/image";
import { Store } from "lucide-react";
import { EmptyState } from "@/components/ui/page-header";
import { SectionHead } from "@/components/ui/section-head";
import { contactHref, type PartnerStore } from "@/lib/partner-stores";

function ContactLine({ line }: { line: string }) {
  const href = contactHref(line);
  if (!href) return <span className="block">{line}</span>;
  return (
    <a
      href={href}
      className="block w-fit max-w-full py-1 font-bold underline underline-offset-4"
    >
      {line}
    </a>
  );
}

/** `compact` is the home page: a small square photo beside the text, above it on tablets. */
function StoreCard({ store, compact = false }: { store: PartnerStore; compact?: boolean }) {
  const Name = compact ? "h3" : "h2";
  return (
    <li className={compact ? "grid grid-cols-[7rem_1fr] items-center gap-x-4 sm:block lg:grid lg:grid-cols-[10rem_1fr] lg:gap-x-5" : ""}>
      <div
        className={`relative flex items-center justify-center overflow-hidden bg-[var(--color-surface)] ${
          compact ? "aspect-square rounded-xl border border-[var(--color-line)] sm:rounded-2xl" : "aspect-[4/3] rounded-2xl"
        }`}
      >
        {store.image ? (
          <Image
            src={store.image}
            alt={store.name}
            fill
            sizes={
              compact
                ? "(min-width: 1024px) 10rem, (min-width: 640px) 33vw, 7rem"
                : "(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
            }
            className="object-cover"
          />
        ) : (
          <Store aria-hidden className={`opacity-30 ${compact ? "h-8 w-8 sm:h-12 sm:w-12" : "h-12 w-12"}`} />
        )}
      </div>
      <div className="min-w-0">
        <Name
          className={`font-display break-words uppercase leading-none ${
            compact ? "text-xl sm:mt-4 sm:text-[1.7rem] lg:mt-0" : "mt-4 text-3xl sm:text-4xl"
          }`}
        >
          {store.name}
        </Name>
        {store.address && (
          <p
            className={`whitespace-pre-line break-words ${
              compact
                ? "mt-1 text-[14px] leading-snug sm:mt-2 sm:text-base"
                : "mt-2 text-[15px] leading-relaxed sm:text-[17px]"
            }`}
          >
            {store.address}
          </p>
        )}
        {store.contact && (
          <div
            className={`break-words leading-relaxed ${
              compact ? "text-[14px] sm:mt-1 sm:text-base" : "mt-2 text-[15px] sm:text-[17px]"
            }`}
          >
            {store.contact.split("\n").map((line, i) => (
              <ContactLine key={i} line={line} />
            ))}
          </div>
        )}
      </div>
    </li>
  );
}

const HOME_STORES = 3;

/** The first stores of the "Magazine partenere" page, on the home page. */
export function HomePartnerStores({ stores }: { stores: PartnerStore[] }) {
  if (stores.length === 0) return null;
  return (
    <section className="mx-auto max-w-7xl px-4 pt-10 sm:pt-14 lg:px-6 lg:pt-20">
      <SectionHead title="Magazine partenere" href="/magazine-partenere" />
      <ul className="grid gap-4 sm:grid-cols-3">
        {stores.slice(0, HOME_STORES).map((store) => (
          <StoreCard key={store.id} store={store} compact />
        ))}
      </ul>
    </section>
  );
}

export function PartnerStores({ stores }: { stores: PartnerStore[] }) {
  if (stores.length === 0) {
    return (
      <div className="mt-8">
        <EmptyState title="Punem lista magazinelor în curând" />
      </div>
    );
  }
  return (
    <ul className="mt-10 grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
      {stores.map((store) => (
        <StoreCard key={store.id} store={store} />
      ))}
    </ul>
  );
}
