import Link from "next/link";
import { ProductCard, type ProductCardData } from "@/components/shop/product-card";

const FEATURED: ProductCardData[] = [
  {
    slug: "pop-up-duchesse",
    name: "Pop-up Duchesse",
    category: "Pop-ups",
    variantInfo: "12 mm · 22 gr",
    price: 49,
    image: "/hero2.png",
    isNew: true,
  },
  {
    slug: "wafters-mulberry",
    name: "Wafters Mulberry",
    category: "Wafters",
    variantInfo: "10 mm dumbells",
    price: 45,
    compareAtPrice: 55,
    image: "/backgroundcategorii.png",
    discountLabel: "-20%",
  },
  {
    slug: "boilies-squid-prune",
    name: "Boilies Squid & Prună",
    category: "Boilies Competition",
    variantInfo: "TARE · 20 mm",
    price: 50,
    image: "/hero1.png",
  },
  {
    slug: "tigernuts-large",
    name: "Tigernuts Large",
    category: "Semințe",
    variantInfo: "1 kg",
    price: 65,
    image: "/hero3.png",
  },
];

export function BestSellers() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-14 lg:px-6">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-secondary)]">
            Cele mai vândute
          </p>
          <h2 className="font-display mt-1 text-3xl uppercase leading-none tracking-wide sm:text-4xl">
            Produse populare
          </h2>
        </div>
        <Link
          href="/magazin"
          className="hidden text-sm font-semibold uppercase tracking-wider text-white/70 hover:text-white sm:block"
        >
          Vezi toate →
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
        {FEATURED.map((p) => (
          <ProductCard key={p.slug} product={p} />
        ))}
      </div>
    </section>
  );
}
