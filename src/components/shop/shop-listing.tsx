import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ProductCard } from "@/components/shop/product-card";
import { Breadcrumbs, EmptyState, type Crumb } from "@/components/ui/page-header";
import type { CategoryProductCard } from "@/lib/db/queries";
import { toCardData } from "@/lib/product-card-data";

/** Title, short text and category links, with the category photo beside them. */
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
    <header className="mx-auto flex max-w-7xl items-stretch gap-10 px-4 pt-5 lg:px-6 lg:pt-8">
      <div className="min-w-0 flex-1 self-center">
        <Breadcrumbs items={crumbs} className="text-[var(--color-text-muted)]" />
        <h1 className="page-title mt-2 [overflow-wrap:anywhere]">{title}</h1>
        {text && (
          <p className="mt-2.5 line-clamp-3 max-w-2xl text-[16px] leading-relaxed text-[var(--color-primary)]/80">
            {text}
          </p>
        )}
        {children}
      </div>
      {imageUrl && (
        <div className="relative hidden h-52 w-[26rem] shrink-0 overflow-hidden rounded-2xl bg-[var(--color-surface)] lg:block">
          <Image src={imageUrl} alt="" fill preload sizes="416px" className="object-cover" />
        </div>
      )}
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
        title="Niciun produs găsit"
        action={
          <Link href={resetHref} className="btn btn-primary">
            Arată toate produsele
          </Link>
        }
      >
        Nimic nu se potrivește cu ce ai ales. Scoate un filtru sau caută altceva.
      </EmptyState>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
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
