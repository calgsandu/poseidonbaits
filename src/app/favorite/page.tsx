import { WishlistView } from "@/components/shop/wishlist-view";
import { PageHeader } from "@/components/ui/page-header";
import { noIndexMetadata } from "@/lib/seo";

export const metadata = {
  title: "Produse favorite",
  ...noIndexMetadata,
};

export default function WishlistPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 lg:px-6 lg:pb-32">
      <PageHeader crumbs={[{ label: "Favorite" }]} title="Favoritele tale" />
      <WishlistView />
    </div>
  );
}
