import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ProductCard } from "@/components/shop/product-card";
import { Breadcrumbs, EmptyState, type Crumb } from "@/components/ui/page-header";
import { Wave } from "@/components/ui/wave";
import type { CategoryProductCard } from "@/lib/db/queries";
import { toCardData } from "@/lib/product-card-data";

/** Photo of the category sinking into the water its title is written on. */
export function ShopHeader({
  crumbs,
  title,
  text,
  imageUrl,
  children,
}: {
  crumbs: Crumb[];
  title: string;
  text?: ReactNode;
  imageUrl?: string | null;
  children?: ReactNode;
}) {
  return (
    <header className="on-water relative isolate overflow-hidden bg-gradient-to-b from-[var(--water-mid)] to-[var(--water-bed)] text-white">
      {imageUrl && (
        <div className="absolute inset-y-0 right-0 -z-10 w-full opacity-35 [mask-image:linear-gradient(to_right,transparent,#000_55%)] lg:w-3/5 lg:opacity-100">
          <Image
            src={imageUrl}
            alt=""
            fill
            priority
            sizes="(min-width: 1024px) 60vw, 100vw"
            className="object-cover"
          />
        </div>
      )}
      <div className="mx-auto flex max-w-7xl flex-col justify-end px-4 pb-12 pt-5 lg:min-h-[21rem] lg:px-6 lg:pb-16 lg:pt-10">
        <Breadcrumbs items={crumbs} className="mb-auto pb-6" />
        <h1 className="page-title max-w-[14ch] [overflow-wrap:anywhere]">{title}</h1>
        {text && (
          <p className="mt-3 max-w-xl text-[16px] leading-relaxed text-white/90 lg:text-[17px]">
            {text}
          </p>
        )}
        {children}
      </div>
      <Wave className="absolute inset-x-0 -bottom-px h-6 text-white lg:h-9" />
    </header>
  );
}

export function ProductResults({
  items,
  page,
  totalPages,
  pageHref,
  fallbackCategory,
  resetHref,
}: {
  items: CategoryProductCard[];
  page: number;
  totalPages: number;
  pageHref: (page: number) => string;
  fallbackCategory?: string;
  resetHref: string;
}) {
  if (items.length === 0) {
    return (
      <EmptyState
        title="Aici nu mușcă nimic"
        action={
          <Link href={resetHref} className="btn btn-primary">
            Arată toate produsele
          </Link>
        }
      >
        Niciun produs nu se potrivește cu ce ai ales. Scoate un filtru sau caută
        altceva.
      </EmptyState>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-4 xl:grid-cols-4">
        {items.map((p) => (
          <ProductCard key={p.id} product={toCardData(p, fallbackCategory)} />
        ))}
      </div>
      {totalPages > 1 && (
        <nav aria-label="Pagini" className="mt-12 flex flex-wrap justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
            <Link
              key={n}
              href={pageHref(n)}
              aria-label={`Pagina ${n}`}
              aria-current={n === page ? "page" : undefined}
              className={`btn min-w-12 px-3 ${n === page ? "btn-primary" : "btn-line"}`}
            >
              {n}
            </Link>
          ))}
        </nav>
      )}
    </>
  );
}
