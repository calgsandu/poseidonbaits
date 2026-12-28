import { CheckoutView } from "@/components/shop/checkout-view";
import { PageHeader } from "@/components/ui/page-header";
import { getCurrentUserWithProfile } from "@/lib/auth/helpers";
import { getDefaultAddressForUser } from "@/lib/db/account-queries";
import { getShippingRates } from "@/lib/db/queries";
import { noIndexMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Finalizare comandă",
  ...noIndexMetadata,
};

export default async function CheckoutPage() {
  const [currentUser, shipping] = await Promise.all([
    getCurrentUserWithProfile(),
    getShippingRates(),
  ]);
  const defaultAddress = currentUser
    ? await getDefaultAddressForUser(currentUser.session.user.id)
    : null;

  const initialValues = currentUser
    ? {
        email: currentUser.session.user.email ?? "",
        fullName:
          defaultAddress?.fullName ?? currentUser.session.user.name ?? "",
        phone: defaultAddress?.phone ?? currentUser.profile?.phone ?? "",
        street: defaultAddress?.street ?? "",
        city: defaultAddress?.city ?? "",
        region: defaultAddress?.region ?? "",
        postalCode: defaultAddress?.postalCode ?? "",
        notes: "",
      }
    : null;

  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 lg:px-6 lg:pb-32">
      <PageHeader
        crumbs={[{ label: "Coș", href: "/cos" }, { label: "Livrare" }]}
        title="Trimite comanda"
      />
      <CheckoutView
        shipping={shipping}
        initialValues={initialValues}
        isAuthenticated={!!currentUser}
        hasDefaultAddress={!!defaultAddress}
      />
    </div>
  );
}
