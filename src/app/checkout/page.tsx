import { CheckoutView } from "@/components/shop/checkout-view";
import { getCurrentUserWithProfile } from "@/lib/auth/helpers";
import { getDefaultAddressForUser } from "@/lib/db/account-queries";
import { noIndexMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Finalizare comandă",
  ...noIndexMetadata,
};

export default async function CheckoutPage() {
  const currentUser = await getCurrentUserWithProfile();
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
    <div className="bg-[var(--color-surface)] text-[var(--color-primary)]">
      <div className="mx-auto max-w-7xl px-4 py-10 lg:px-6 lg:py-14">
        <h1 className="font-display text-4xl uppercase leading-none tracking-wide sm:text-5xl">
          Finalizare comandă
        </h1>
        <p className="mt-3 text-sm text-[var(--color-text-muted)]">
          Completează datele de livrare și plasează comanda.
        </p>

        <div className="mt-8">
          <CheckoutView
            initialValues={initialValues}
            isAuthenticated={!!currentUser}
            hasDefaultAddress={!!defaultAddress}
          />
        </div>
      </div>
    </div>
  );
}
