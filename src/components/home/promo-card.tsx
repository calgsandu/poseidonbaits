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
    <section className="mx-auto max-w-7xl px-4 pt-14 lg:px-6 lg:pt-20">
      <div className="grid items-center overflow-hidden rounded-2xl bg-[var(--color-surface)] lg:grid-cols-2">
        <div className="order-2 p-5 pt-2 sm:p-10 lg:order-1 lg:p-14">
          <p className="w-fit rounded-full bg-[var(--color-neon)] px-4 py-1.5 text-sm font-bold">
            {product.promotionLabel ?? "Bestseller"}
          </p>
          <h2 className="font-display mt-4 text-[2.6rem] uppercase leading-[0.98] tracking-[0.02em] sm:text-6xl">
            {product.name}
          </h2>
          {description && (
            <p className="mt-4 line-clamp-4 max-w-xl text-[16px] leading-relaxed text-[var(--color-primary)]/80">
              {description}
            </p>
          )}
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
            {product.basePrice > 0 && (
              <p className="flex items-baseline gap-3">
                <span className="font-display text-5xl leading-none">
                  {product.priceFrom && <span className="mr-2 text-2xl">de la</span>}
                  {formatPrice(product.basePrice)} lei
                </span>
                {oldPrice && (
                  <s className="text-lg text-[var(--color-text-muted)]">
                    {formatPrice(oldPrice)} lei
                  </s>
                )}
              </p>
            )}
            <Link href={`/magazin/${product.slug}`} className="btn btn-primary px-7">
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
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover mix-blend-multiply"
          />
        </Link>
      </div>
    </section>
  );
}
