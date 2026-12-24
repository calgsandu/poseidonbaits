import { CartView } from "@/components/shop/cart-view";
import { getShippingRates } from "@/lib/db/queries";
import { noIndexMetadata } from "@/lib/seo";

export const metadata = {
  title: "Coș de cumpărături",
  ...noIndexMetadata,
};

export default async function CartPage() {
  const shipping = await getShippingRates();

  return (
    <div className="bg-[var(--color-surface)] text-[var(--color-primary)]">
      <div className="mx-auto max-w-7xl px-4 py-10 lg:px-6 lg:py-14">
        <h1 className="font-display text-4xl uppercase leading-none tracking-wide sm:text-5xl">
          Coș de cumpărături
        </h1>

        <div className="mt-8">
          <CartView shipping={shipping} />
        </div>
      </div>
    </div>
  );
}
