import Link from "next/link";
import { ProductCard, type ProductCardData } from "@/components/shop/product-card";
import type { CategoryProductCard } from "@/lib/db/queries";

function toCardData(p: CategoryProductCard): ProductCardData {
  const discount =
    p.promotionLabel ??
    (p.compareAtPrice && p.compareAtPrice > p.basePrice
      ? `-${Math.round(((p.compareAtPrice - p.basePrice) / p.compareAtPrice) * 100)}%`
      : undefined);

  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    category: p.categoryName ?? "Poseidon Baits",
    variantInfo: p.weight ?? undefined,
    price: p.basePrice,
    compareAtPrice: p.compareAtPrice ?? undefined,
    image: p.imageUrl ?? "/hero1.png",
    isNew: p.isNew,
    discountLabel: discount,
    weight: p.weight ?? undefined,
  };
}

export function BestSellers({
  products,
}: {
  products: CategoryProductCard[];
}) {
  if (products.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 pb-4 pt-14 lg:px-6 lg:pb-5">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-primary-light)]">
            Cele mai vândute
          </p>
          <h2 className="font-display mt-1 text-3xl uppercase leading-none tracking-wide text-[var(--color-primary)] sm:text-4xl">
            Produse populare
          </h2>
        </div>
        <Link
          href="/magazin"
          className="hidden text-sm font-semibold uppercase tracking-wider text-[color:color-mix(in_srgb,var(--color-primary)_70%,transparent)] transition hover:text-[var(--color-primary)] sm:block"
        >
          Vezi toate →
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-4">
        {products.slice(0, 8).map((p) => (
          <ProductCard key={p.id} product={toCardData(p)} />
        ))}
      </div>
    </section>
  );
}
