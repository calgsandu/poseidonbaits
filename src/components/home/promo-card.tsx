import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import type { PromotionProduct } from "@/lib/db/queries";

export function PromoCard({ product }: { product: PromotionProduct | null }) {
  if (!product) return null;

  const image = product.imageUrl ?? "/hero1.png";
  const label = product.promotionLabel ?? "Cel mai bine vândut";
  const description =
    product.promotionDescription ?? product.description ?? null;
  const hasDiscount = Boolean(
    product.compareAtPrice && product.compareAtPrice > product.basePrice,
  );

  return (
    <section className="mx-auto max-w-7xl px-4 pb-8 pt-4 lg:px-6 lg:pt-5">
      <Link
        href={`/magazin/${product.slug}`}
        className="motion-card motion-reveal group relative isolate flex flex-col overflow-hidden rounded-3xl bg-white ring-1 ring-[var(--color-primary)] lg:flex-row lg:items-stretch"
      >
        {/* Content */}
        <div className="relative z-10 flex flex-1 flex-col justify-center p-6 sm:p-10 lg:max-w-[55%] lg:py-12">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[var(--color-neon)] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-primary)] shadow-[0_4px_18px_-4px_rgba(218,255,99,0.6)] sm:text-xs">
            <Sparkles className="h-3.5 w-3.5" strokeWidth={2.5} />
            {label}
          </span>

          {/* Mobile image */}
          <div className="relative mt-6 aspect-[5/4] w-full overflow-hidden rounded-2xl bg-[var(--color-primary)]/5 ring-1 ring-[var(--color-primary)]/10 lg:hidden">
            <Image
              src={image}
              alt={product.name}
              fill
              sizes="100vw"
              className="motion-image object-contain p-4 group-hover:scale-[1.015]"
            />
          </div>

          <h2 className="font-display mt-6 text-[2.15rem] uppercase leading-[0.95] tracking-tight text-[var(--color-primary)] sm:text-[2.75rem] lg:text-[3rem]">
            {product.name}
          </h2>

          {description && (
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[var(--color-primary)]/70 sm:text-base">
              {description}
            </p>
          )}

          <div className="mt-6 flex flex-wrap items-end gap-x-4 gap-y-1">
            <span className="font-display text-5xl leading-none text-[var(--color-primary)] sm:text-6xl">
              {product.basePrice}
              <span className="ml-1 text-2xl text-[var(--color-primary)]/70 sm:text-3xl">
                lei
              </span>
            </span>
            {hasDiscount && (
              <span className="text-lg text-[var(--color-primary)]/35 line-through">
                {product.compareAtPrice} lei
              </span>
            )}
          </div>

          <div className="motion-press mt-7 inline-flex w-fit items-center gap-2 rounded-full bg-[var(--color-primary)] px-6 py-3 text-sm font-bold uppercase tracking-wider text-white shadow-lg shadow-[var(--color-primary)]/25 group-hover:bg-[var(--color-neon)] group-hover:text-[var(--color-primary)] group-hover:shadow-[var(--color-neon)]/40">
            Comandă acum
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </div>
        </div>

        {/* Desktop image */}
        <div className="relative z-10 hidden lg:flex lg:flex-1 lg:items-center lg:justify-center lg:p-8">
          <div className="relative h-full w-full max-w-md">
            <Image
              src={image}
              alt={product.name}
              fill
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="motion-image object-contain group-hover:scale-[1.015]"
            />
          </div>
        </div>
      </Link>
    </section>
  );
}
