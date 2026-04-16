import Link from "next/link";
import { ProductCard, type ProductCardData } from "@/components/shop/product-card";

const FEATURED: ProductCardData[] = [
  {
    id: "mock-pop-up-duchesse",
    slug: "pop-up-duchesse",
    name: "Pop-up Duchesse",
    category: "Pop-ups",
    variantInfo: "12 mm · 22 gr",
    price: 49,
    image: "/hero2.png",
    isNew: true,
  },
  {
    id: "mock-wafters-mulberry",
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
    id: "mock-boilies-squid-prune",
    slug: "boilies-squid-prune",
    name: "Boilies Squid & Prună",
    category: "Boilies Competition",
    variantInfo: "TARE · 20 mm",
    price: 50,
    image: "/hero1.png",
  },
  {
    id: "mock-tigernuts-large",
    slug: "tigernuts-large",
    name: "Tigernuts Large",
    category: "Semințe",
    variantInfo: "1 kg",
    price: 65,
    image: "/hero3.png",
  },
  {
    id: "mock-porumb-aromatizat-mango",
    slug: "porumb-aromatizat-mango",
    name: "Porumb Aromatizat Mango",
    category: "Semințe",
    variantInfo: "500 g",
    price: 25,
    image: "/hero1.png",
  },
  {
    id: "mock-porumb-aromatizat-usturoi",
    slug: "porumb-aromatizat-usturoi",
    name: "Porumb Aromatizat Usturoi",
    category: "Semințe",
    variantInfo: "500 g",
    price: 25,
    image: "/backgroundcategorii.png",
  },
  {
    id: "mock-wafters-squid-ananas",
    slug: "wafters-squid-ananas",
    name: "Wafters Squid & Ananas",
    category: "Wafters",
    variantInfo: "14 mm",
    price: 22,
    image: "/hero2.png",
  },
  {
    id: "mock-groundbait-fishmeal-squid",
    slug: "groundbait-fishmeal-squid",
    name: "Groundbait Fishmeal & Squid",
    category: "Groundbait",
    variantInfo: "1 kg",
    price: 44,
    compareAtPrice: 55,
    image: "/hero3.png",
    discountLabel: "-20%",
  },
];

export function BestSellers() {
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
        {FEATURED.slice(0, 8).map((p) => (
          <ProductCard key={p.slug} product={p} />
        ))}
      </div>
    </section>
  );
}
