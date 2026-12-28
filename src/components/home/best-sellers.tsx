import { ProductCard } from "@/components/shop/product-card";
import { SectionHead } from "@/components/ui/section-head";
import type { CategoryProductCard } from "@/lib/db/queries";
import { toCardData } from "@/lib/product-card-data";

export function BestSellers({ products }: { products: CategoryProductCard[] }) {
  if (products.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 pt-10 sm:pt-14 lg:px-6 lg:pt-20">
      <SectionHead title="Cele mai vândute" href="/magazin" />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={toCardData(product)} />
        ))}
      </div>
    </section>
  );
}
