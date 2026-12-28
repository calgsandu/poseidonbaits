import Image from "next/image";
import { Store } from "lucide-react";
import { EmptyState } from "@/components/ui/page-header";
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

function StoreCard({ store }: { store: PartnerStore }) {
  return (
    <li>
      <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-2xl bg-[var(--color-surface)]">
        {store.image ? (
          <Image
            src={store.image}
            alt={store.name}
            fill
            sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
            className="object-cover"
          />
        ) : (
          <Store aria-hidden className="h-12 w-12 opacity-30" />
        )}
      </div>
      <h2 className="font-display mt-4 break-words text-3xl uppercase sm:text-4xl leading-none">
        {store.name}
      </h2>
      {store.address && (
        <p className="mt-2 whitespace-pre-line break-words text-[15px] sm:text-[17px] leading-relaxed">
          {store.address}
        </p>
      )}
      {store.contact && (
        <div className="mt-2 break-words text-[15px] sm:text-[17px] leading-relaxed">
          {store.contact.split("\n").map((line, i) => (
            <ContactLine key={i} line={line} />
          ))}
        </div>
      )}
    </li>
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
