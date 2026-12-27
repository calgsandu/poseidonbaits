import Link from "next/link";
import { ProductCard } from "@/components/shop/product-card";
import type { CategoryProductCard } from "@/lib/db/queries";
import { toCardData } from "@/lib/product-card-data";

export function BestSellers({ products }: { products: CategoryProductCard[] }) {
  if (products.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 pt-14 lg:px-6 lg:pt-20">
      <div className="mb-6 flex items-end justify-between gap-4">
        <h2 className="section-title">Cele mai vândute</h2>
        <Link
          href="/magazin"
          className="whitespace-nowrap pb-0.5 text-[15px] font-semibold underline decoration-[var(--color-secondary)] decoration-2 underline-offset-[6px] hover:decoration-[var(--color-primary)]"
        >
          Tot magazinul
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-4 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={toCardData(product)} />
        ))}
      </div>
    </section>
  );
}
