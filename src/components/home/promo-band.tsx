import Image from "next/image";
import Link from "next/link";
import { getAroma } from "@/lib/aroma";
import type { PromotionProduct } from "@/lib/db/queries";
import { formatPrice } from "@/lib/format";
import { toPlainText } from "@/lib/rich-text";

/** One product, given the whole width and the colour of its aroma. */
export function PromoBand({ product }: { product: PromotionProduct }) {
  const aroma = getAroma(product.name);
  const description =
    product.promotionDescription ?? toPlainText(product.description);
  const oldPrice =
    product.compareAtPrice && product.compareAtPrice > product.basePrice
      ? product.compareAtPrice
      : null;

  return (
    <section
      className="mt-14 overflow-hidden lg:mt-20"
      style={{ backgroundColor: aroma.tint }}
    >
      <div className="mx-auto grid max-w-7xl items-center gap-2 lg:grid-cols-[1.1fr_1fr] lg:gap-8 lg:px-6">
        <div className="relative order-2 aspect-square lg:order-1 lg:aspect-[5/4]">
          <Image
            src={product.imageUrl ?? "/hero1.webp"}
            alt=""
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover mix-blend-multiply"
          />
        </div>
        <div className="order-1 px-4 pt-10 lg:order-2 lg:px-0 lg:py-14">
          <p className="w-fit rounded-lg bg-[var(--color-neon)] px-3 py-1 text-sm font-bold text-[var(--color-primary-dark)]">
            {product.promotionLabel ?? "Cel mai vândut"}
          </p>
          <h2 className="font-display mt-4 text-[clamp(2.75rem,2rem+3.2vw,5rem)] uppercase leading-[0.96]">
            {product.name}
          </h2>
          {description && (
            <p className="mt-4 line-clamp-4 max-w-xl text-[17px] leading-relaxed text-[var(--color-primary)]/85">
              {description}
            </p>
          )}
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
            {product.basePrice > 0 && (
              <p className="flex items-baseline gap-3">
                <span className="font-display text-6xl leading-none">
                  {product.priceFrom && <span className="mr-2 text-3xl">de la</span>}
                  {formatPrice(product.basePrice)} lei
                </span>
                {oldPrice && (
                  <s className="text-lg text-[var(--color-primary)]/70">
                    {formatPrice(oldPrice)} lei
                  </s>
                )}
              </p>
            )}
            <Link href={`/magazin/${product.slug}`} className="btn btn-primary px-7">
              Vezi produsul
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
