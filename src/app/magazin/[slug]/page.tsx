import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { JsonLd } from "@/components/seo/json-ld";
import { ProductDetail } from "@/components/shop/product-detail";
import { ProductCard, type ProductCardData } from "@/components/shop/product-card";
import { RichText } from "@/components/ui/rich-text";
import { getUnitPrice } from "@/lib/cart";
import { getProductBySlug, getRelatedProducts } from "@/lib/db/queries";
import {
  absoluteUrl,
  canonical,
  openGraph,
  truncateDescription,
  twitter,
} from "@/lib/seo";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const getCachedProductBySlug = cache(getProductBySlug);

function buildBreadcrumbJsonLd(product: NonNullable<Awaited<ReturnType<typeof getProductBySlug>>>) {
  const items = [
    { name: "Acasă", url: absoluteUrl("/") },
    { name: "Magazin", url: absoluteUrl("/magazin") },
  ];

  if (product.category) {
    items.push({
      name: product.category.name,
      url: absoluteUrl(`/categorie/${product.category.slug}`),
    });
  }

  items.push({
    name: product.name,
    url: absoluteUrl(`/magazin/${product.slug}`),
  });

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

function buildProductJsonLd(product: NonNullable<Awaited<ReturnType<typeof getProductBySlug>>>) {
  const images = product.images.map((image) => absoluteUrl(image.url));
  const productUrl = absoluteUrl(`/magazin/${product.slug}`);
  const inStock =
    product.variants.length === 0 || product.variants.some((variant) => variant.stock > 0);
  const prices =
    product.variants.length > 0
      ? product.variants.map((variant) =>
          getUnitPrice(product.basePrice, variant.price),
        )
      : [product.basePrice];
  const lowPrice = Math.min(...prices);
  const highPrice = Math.max(...prices);

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: truncateDescription(product.description, product.name),
    image: images.length > 0 ? images : [absoluteUrl("/og/poseidon-og.png")],
    sku: product.variants.find((variant) => variant.sku)?.sku ?? product.id,
    brand: {
      "@type": "Brand",
      name: "Poseidon Baits",
    },
    category: product.category?.name,
    offers:
      product.variants.length > 1
        ? {
            "@type": "AggregateOffer",
            url: productUrl,
            priceCurrency: "MDL",
            lowPrice: lowPrice.toFixed(2),
            highPrice: highPrice.toFixed(2),
            offerCount: product.variants.length,
            availability: inStock
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
          }
        : {
            "@type": "Offer",
            url: productUrl,
            priceCurrency: "MDL",
            price: lowPrice.toFixed(2),
            availability: inStock
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
          },
  };
}

export default async function ProductPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const { varianta } = await searchParams;
  const initialVariantId = typeof varianta === "string" ? varianta : undefined;
  const product = await getCachedProductBySlug(slug);
  if (!product) notFound();

  const related = product.category
    ? await getRelatedProducts(product.category.id, product.id, 4)
    : [];

  return (
    <div className="bg-[var(--color-surface)] text-[var(--color-primary)]">
      <JsonLd data={buildProductJsonLd(product)} />
      <JsonLd data={buildBreadcrumbJsonLd(product)} />
      <div className="relative mx-auto max-w-7xl px-4 py-8 lg:px-6 lg:py-12">
        <nav className="mb-6 text-xs text-[var(--color-text-muted)]">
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
          <ProductDetail
            product={product}
            initialVariantId={initialVariantId}
            description={
              product.description ? (
                <RichText
                  value={product.description}
                  className="text-sm leading-relaxed text-[var(--color-primary)]/90 lg:max-w-5xl lg:text-lg lg:leading-8"
                />
              ) : null
            }
          />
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
                  className="text-sm font-semibold text-[var(--color-primary)] hover:text-[var(--color-secondary)]"
                >
                  Vezi toate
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
                  priceFrom: p.priceFrom,
                  compareAtPrice: p.compareAtPrice ?? undefined,
                  image: p.imageUrl ?? "/backgroundcategorii.webp",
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
  const product = await getCachedProductBySlug(slug);
  if (!product) return { title: "Produs — Poseidon Baits" };
  const title = product.seoTitle ?? product.name;
  const description = truncateDescription(
    product.seoDescription ?? product.description,
    `${product.name} — Poseidon Baits`,
  );
  const image = product.images[0]?.url ?? "/og/poseidon-og.png";

  return {
    title,
    description,
    alternates: canonical(`/magazin/${product.slug}`),
    openGraph: openGraph(`/magazin/${product.slug}`, {
      title,
      description,
      image,
    }),
    twitter: {
      ...twitter,
      title,
      description,
      images: [absoluteUrl(image)],
    },
  };
}
