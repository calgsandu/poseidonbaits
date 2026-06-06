import { CartView } from "@/components/shop/cart-view";
import { noIndexMetadata } from "@/lib/seo";

export const metadata = {
  title: "Coș de cumpărături",
  ...noIndexMetadata,
};

export default function CartPage() {
  return (
    <div className="bg-[var(--color-surface)] text-[var(--color-primary)]">
      <div className="mx-auto max-w-7xl px-4 py-10 lg:px-6 lg:py-14">
        <h1 className="font-display text-4xl uppercase leading-none tracking-wide sm:text-5xl">
          Coș de cumpărături
        </h1>
        <p className="mt-3 text-sm text-[var(--color-text-muted)]">
          Verifică produsele alese și continuă la finalizarea comenzii.
        </p>

        <div className="mt-8">
          <CartView />
        </div>
      </div>
    </div>
  );
}
