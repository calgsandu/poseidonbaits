import { notFound } from "next/navigation";
import { cache } from "react";
import { JsonLd } from "@/components/seo/json-ld";
import { ProductDetail } from "@/components/shop/product-detail";
import { ProductCard } from "@/components/shop/product-card";
import { toCardData } from "@/lib/product-card-data";
import { RichText } from "@/components/ui/rich-text";
import { Breadcrumbs } from "@/components/ui/page-header";
import { getUnitPrice } from "@/lib/cart";
import { getProductBySlug, getRelatedProducts, getShippingRates } from "@/lib/db/queries";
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

  const [related, shipping] = await Promise.all([
    product.category
      ? getRelatedProducts(product.category.id, product.id, 4)
      : [],
    getShippingRates(),
  ]);

  return (
    <div className="pb-24">
      <JsonLd data={buildProductJsonLd(product)} />
      <JsonLd data={buildBreadcrumbJsonLd(product)} />
      <div className="mx-auto max-w-7xl px-4 lg:px-6">
        <Breadcrumbs
          items={[
            { label: "Magazin", href: "/magazin" },
            ...(product.category
              ? [
                  {
                    label: product.category.name,
                    href: `/categorie/${product.category.slug}`,
                  },
                ]
              : []),
            { label: product.name },
          ]}
          className="py-3 text-[var(--color-text-muted)] lg:pb-7 lg:pr-[55%] lg:pt-8"
        />

        <ProductDetail
          product={product}
          initialVariantId={initialVariantId}
          shipping={shipping}
          description={
            product.description ? (
              <RichText
                value={product.description}
                className="max-w-[68ch] text-[17px] leading-[1.7]"
              />
            ) : null
          }
        />

        {related.length > 0 && (
          <section className="mt-14 lg:mt-20">
            <h2 className="section-title mb-6">Merg și acestea</h2>
            <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-4 lg:grid-cols-4">
              {related.map((p) => (
                <ProductCard
                  key={p.id}
                  product={toCardData(p, product.category?.name)}
                />
              ))}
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
