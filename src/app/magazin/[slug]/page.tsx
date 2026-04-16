import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductDetail } from "@/components/shop/product-detail";
import { ProductCard, type ProductCardData } from "@/components/shop/product-card";
import { getProductBySlug, getRelatedProducts } from "@/lib/db/queries";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const related = product.category
    ? await getRelatedProducts(product.category.id, product.id, 4)
    : [];

  return (
    <div className="bg-[var(--color-surface)] text-[var(--color-primary)]">
      <div className="relative mx-auto max-w-7xl px-4 py-8 lg:px-6 lg:py-12">
        <nav className="mb-6 text-xs uppercase tracking-wider text-[var(--color-text-muted)]">
          <Link href="/" className="hover:text-[var(--color-primary)]">
            Acasă
          </Link>
          {product.category && (
            <>
              <span className="mx-2">/</span>
              <Link
                href={`/categorie/${product.category.slug}`}
                className="hover:text-[var(--color-primary)]"
              >
                {product.category.name}
              </Link>
            </>
          )}
          <span className="mx-2">/</span>
          <span className="text-[var(--color-primary)]">{product.name}</span>
        </nav>

        <div>
          <ProductDetail product={product} />
        </div>

        {related.length > 0 && (
          <section className="mt-16">
            <div className="mb-6 flex items-end justify-between">
              <h2 className="font-display text-2xl uppercase tracking-wide sm:text-3xl">
                Produse recomandate
              </h2>
              {product.category && (
                <Link
                  href={`/categorie/${product.category.slug}`}
                  className="text-sm font-semibold uppercase tracking-wider text-[var(--color-primary)] hover:text-[var(--color-secondary)]"
                >
                  Vezi toate →
                </Link>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
              {related.map((p) => {
                const card: ProductCardData = {
                  id: p.id,
                  slug: p.slug,
                  name: p.name,
                  category: p.categoryName ?? product.category?.name ?? "",
                  variantInfo: p.weight ?? undefined,
                  price: p.basePrice,
                  compareAtPrice: p.compareAtPrice ?? undefined,
                  image: p.imageUrl ?? "/backgroundcategorii.png",
                  isNew: p.isNew,
                  discountLabel: p.promotionLabel ?? undefined,
                  weight: p.weight ?? undefined,
                };
                return <ProductCard key={p.id} product={card} />;
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Produs — Poseidon Baits" };
  return {
    title: product.seoTitle ?? `${product.name} — Poseidon Baits`,
    description:
      product.seoDescription ??
      product.description ??
      `${product.name} — Poseidon Baits`,
  };
}
