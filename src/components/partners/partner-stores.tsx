import Image from "next/image";
import { MapPin, Phone, Store } from "lucide-react";
import { contactHref, type PartnerStore } from "@/lib/partner-stores";

function ContactLine({ line }: { line: string }) {
  const href = contactHref(line);
  if (!href) return <span className="block">{line}</span>;
  return (
    <a
      href={href}
      className="block w-fit max-w-full font-semibold underline-offset-4 hover:underline"
    >
      {line}
    </a>
  );
}

function StoreCard({ store }: { store: PartnerStore }) {
  return (
    <li className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
      <div className="relative flex aspect-[4/3] items-center justify-center bg-[var(--color-primary)]/5">
        {store.image ? (
          <Image
            src={store.image}
            alt={store.name}
            fill
            sizes="(min-width: 896px) 424px, (min-width: 640px) 50vw, 100vw"
            className="object-cover"
          />
        ) : (
          <Store aria-hidden className="h-12 w-12 opacity-30" />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-4 p-5">
        <h2 className="break-words font-display text-3xl uppercase leading-none tracking-wide">
          {store.name}
        </h2>
        {(store.address || store.contact) && (
          <div className="space-y-3 rounded-xl bg-[var(--color-surface)] p-4 text-sm leading-6 ring-1 ring-black/5">
            {store.address && (
              <div className="flex gap-3">
                <MapPin
                  aria-label="Adresă"
                  className="mt-1 h-4 w-4 shrink-0 text-[var(--color-primary-light)]"
                />
                <p className="min-w-0 whitespace-pre-line break-words">
                  {store.address}
                </p>
              </div>
            )}
            {store.contact && (
              <div className="flex gap-3">
                <Phone
                  aria-label="Contact"
                  className="mt-1 h-4 w-4 shrink-0 text-[var(--color-primary-light)]"
                />
                <div className="min-w-0 break-words">
                  {store.contact.split("\n").map((line, i) => (
                    <ContactLine key={i} line={line} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </li>
  );
}

export function PartnerStores({ stores }: { stores: PartnerStore[] }) {
  if (stores.length === 0) {
    return (
      <div className="mt-8 rounded-2xl border border-dashed border-black/10 bg-white py-16 text-center">
        <p className="font-display text-xl uppercase tracking-wide">În curând</p>
        <p className="mt-2 text-sm text-[var(--color-text-muted)]">
          Pregătim lista magazinelor.
        </p>
      </div>
    );
  }
  return (
    <ul className="mt-8 grid gap-4 sm:grid-cols-2">
      {stores.map((store) => (
        <StoreCard key={store.id} store={store} />
      ))}
    </ul>
  );
}
