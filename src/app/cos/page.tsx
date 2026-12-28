import { CartView } from "@/components/shop/cart-view";
import { PageHeader } from "@/components/ui/page-header";
import { getShippingRates } from "@/lib/db/queries";
import { noIndexMetadata } from "@/lib/seo";

export const metadata = {
  title: "Coș de cumpărături",
  ...noIndexMetadata,
};

export default async function CartPage() {
  const shipping = await getShippingRates();

  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 lg:px-6 lg:pb-32">
      <PageHeader crumbs={[{ label: "Coș" }]} title="Coșul tău" />
      <CartView shipping={shipping} />
    </div>
  );
}
