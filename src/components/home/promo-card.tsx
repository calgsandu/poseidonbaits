import Image from "next/image";
import Link from "next/link";
import type { PromotionProduct } from "@/lib/db/queries";
import { formatPrice } from "@/lib/format";
import { toPlainText } from "@/lib/rich-text";

/** One product the shop pushes, given the whole width. */
export function PromoCard({ product }: { product: PromotionProduct }) {
  const description = product.promotionDescription ?? toPlainText(product.description);
  const oldPrice =
    product.compareAtPrice && product.compareAtPrice > product.basePrice
      ? product.compareAtPrice
      : null;

  return (
    <section className="mx-auto max-w-7xl px-4 pt-10 sm:pt-14 lg:px-6 lg:pt-20">
      <div className="grid items-center overflow-hidden rounded-2xl bg-[var(--color-surface)] lg:grid-cols-2">
        <div className="order-2 p-4 pt-1 sm:p-10 lg:order-1 lg:p-14">
          <p className="w-fit rounded-full bg-[var(--color-neon)] px-3 py-1 text-xs font-bold sm:px-4 sm:py-1.5 sm:text-sm">
            {product.promotionLabel ?? "Bestseller"}
          </p>
          <h2 className="font-display mt-3 text-[1.85rem] uppercase sm:mt-4 leading-[0.98] tracking-[0.02em] sm:text-6xl">
            {product.name}
          </h2>
          {description && (
            <p className="mt-2.5 line-clamp-3 max-w-xl text-sm leading-relaxed text-[var(--color-primary)]/80 sm:mt-4 sm:line-clamp-4 sm:text-base sm:leading-relaxed">
              {description}
            </p>
          )}
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3 sm:mt-6 sm:gap-x-6">
            {product.basePrice > 0 && (
              <p className="flex items-baseline gap-3">
                <span className="font-display text-[2rem] leading-none sm:text-5xl">
                  {product.priceFrom && <span className="mr-2 text-lg sm:text-2xl">de la</span>}
                  {formatPrice(product.basePrice)} lei
                </span>
                {oldPrice && (
                  <s className="text-lg text-[var(--color-text-muted)]">
                    {formatPrice(oldPrice)} lei
                  </s>
                )}
              </p>
            )}
            <Link href={`/magazin/${product.slug}`} className="btn btn-primary sm:px-7">
              Comandă acum
            </Link>
          </div>
        </div>
        <Link
          href={`/magazin/${product.slug}`}
          tabIndex={-1}
          aria-hidden
          className="relative order-1 block aspect-[4/3] lg:order-2 lg:aspect-auto lg:h-full lg:min-h-[27rem]"
        >
          <Image
            src={product.imageUrl ?? "/hero1.webp"}
            alt=""
            fill
            sizes="(min-width: 1280px) 620px, (min-width: 1024px) 50vw, 100vw"
            className="object-cover mix-blend-multiply"
          />
        </Link>
      </div>
    </section>
  );
}
