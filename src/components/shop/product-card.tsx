import Image from "next/image";
import Link from "next/link";
import { Heart, ShoppingCart } from "lucide-react";

export type ProductCardData = {
  slug: string;
  name: string;
  category: string;
  variantInfo?: string;
  price: number;
  compareAtPrice?: number;
  image: string;
  isNew?: boolean;
  discountLabel?: string;
};

export function ProductCard({ product }: { product: ProductCardData }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl bg-white text-[#023757] shadow-sm ring-1 ring-black/5 transition hover:-translate-y-1 hover:shadow-xl">
      <div className="relative aspect-square overflow-hidden bg-[#f4f7fa]">
        <Link href={`/magazin/${product.slug}`}>
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        </Link>
        <button
          type="button"
          aria-label="Adaugă la favorite"
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#023757] shadow transition hover:bg-white hover:text-rose-500"
        >
          <Heart className="h-4 w-4" />
        </button>
        <div className="absolute left-3 top-3 flex flex-col gap-1">
          {product.isNew && (
            <span className="rounded-full bg-[var(--color-neon)] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#023757]">
              Nou
            </span>
          )}
          {product.discountLabel && (
            <span className="rounded-full bg-rose-500 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
              {product.discountLabel}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5a7388]">
          {product.category}
        </p>
        <h3 className="font-display text-lg uppercase leading-tight tracking-wide line-clamp-2">
          <Link href={`/magazin/${product.slug}`}>{product.name}</Link>
        </h3>
        {product.variantInfo && (
          <p className="text-xs text-[#5a7388]">{product.variantInfo}</p>
        )}

        <div className="mt-auto flex items-baseline gap-2 pt-2">
          <span className="font-display text-2xl text-[#023757]">
            {product.price} lei
          </span>
          {product.compareAtPrice && (
            <span className="text-sm text-[#98a9b5] line-through">
              {product.compareAtPrice} lei
            </span>
          )}
        </div>

        <button
          type="button"
          className="mt-3 flex items-center justify-center gap-2 rounded-full bg-[#023757] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#034873]"
        >
          <ShoppingCart className="h-4 w-4" /> Adaugă în coș
        </button>
      </div>
    </article>
  );
}
