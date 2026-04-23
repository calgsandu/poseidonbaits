import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { PromotionProduct } from "@/lib/db/queries";

export function PromoCard({ product }: { product: PromotionProduct | null }) {
  if (!product) return null;

  const image = product.imageUrl ?? "/hero1.png";
  const label = product.promotionLabel ?? "Cel mai bine vândut";
  const description =
    product.promotionDescription ?? product.description ?? null;

  return (
    <section className="mx-auto max-w-7xl px-4 pb-8 pt-4 lg:px-6 lg:pt-5">
      <Link
        href={`/magazin/${product.slug}`}
        className="group relative flex flex-col overflow-hidden rounded-3xl bg-gradient-to-r from-[var(--color-primary)] via-[#6f8faa] to-[var(--color-primary)] p-5 sm:p-10 lg:flex-row"
      >
        <div className="relative z-10 flex-1 lg:max-w-[52%]">
          <span className="inline-flex items-center gap-2 rounded-full bg-[var(--color-neon)] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[var(--color-primary)] sm:text-xs">
            {label}
          </span>
          <div className="relative z-10 mt-4 aspect-[16/10] w-full overflow-hidden rounded-2xl sm:mt-8 lg:hidden">
            <Image
              src={image}
              alt={product.name}
              fill
              sizes="100vw"
              className="scale-[1.04] object-cover object-center [mask-image:radial-gradient(circle_at_center,black_62%,transparent_100%)] opacity-95"
            />
          </div>
          <h2 className="font-display mt-4 max-w-none text-[2.55rem] uppercase leading-[0.9] text-white sm:max-w-none sm:text-5xl sm:leading-none">
            {product.name}
          </h2>
          {description && (
            <p className="mt-3 max-w-[18rem] text-base leading-snug text-white/72 sm:max-w-md sm:text-base">
              {description}
            </p>
          )}
          <div className="mt-5 flex items-baseline gap-3">
            <span className="font-display text-[3rem] leading-none text-white sm:text-5xl">
              {product.basePrice} lei
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.basePrice && (
              <span className="text-2xl text-white/45 line-through sm:text-lg">
                {product.compareAtPrice} lei
              </span>
            )}
          </div>
          <div className="mt-5 inline-flex w-fit items-center gap-2 rounded-full bg-[var(--color-secondary)] px-5 py-3 text-sm font-bold uppercase tracking-wider text-[var(--color-primary)] transition group-hover:gap-3 sm:px-5 sm:py-2.5">
            Comandă acum <ArrowRight className="h-4 w-4" />
          </div>
        </div>

        <div className="relative z-10 hidden w-full overflow-hidden rounded-2xl sm:mt-8 lg:mt-0 lg:ml-8 lg:block lg:min-h-[320px] lg:flex-1 lg:self-stretch lg:rounded-none">
          <Image
            src={image}
            alt={product.name}
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="scale-[1.05] object-cover object-[50%_58%] opacity-95 mix-blend-screen [mask-image:radial-gradient(circle_at_center,black_58%,black_74%,transparent_100%)] transition duration-500 group-hover:scale-[1.08]"
          />
        </div>
      </Link>
    </section>
  );
}
