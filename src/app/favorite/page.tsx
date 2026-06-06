import { WishlistView } from "@/components/shop/wishlist-view";
import { noIndexMetadata } from "@/lib/seo";

export const metadata = {
  title: "Produse favorite",
  ...noIndexMetadata,
};

export default function WishlistPage() {
  return (
    <div className="bg-[var(--color-surface)] text-[var(--color-primary)]">
      <div className="mx-auto max-w-7xl px-4 py-10 lg:px-6 lg:py-14">
        <h1 className="font-display text-4xl uppercase leading-none tracking-wide sm:text-5xl">
          Produsele mele favorite
        </h1>
        <p className="mt-3 text-sm text-[var(--color-text-muted)]">
          Produsele salvate rămân aici până le adaugi în coș sau le elimini.
        </p>

        <div className="mt-8">
          <WishlistView />
        </div>
      </div>
    </div>
  );
}
