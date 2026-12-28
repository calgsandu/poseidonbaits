import Link from "next/link";
import { Heart, Package, Shield } from "lucide-react";
import { AddressForm } from "@/components/account/address-form";
import { ProfileForm } from "@/components/account/profile-form";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { PageHeader } from "@/components/ui/page-header";
import { requireAuth } from "@/lib/auth/helpers";
import { getUserDisplayName } from "@/lib/auth/user-display";
import { getDefaultAddressForUser } from "@/lib/db/account-queries";
import { noIndexMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Contul meu",
  ...noIndexMetadata,
};

export default async function AccountPage() {
  const currentUser = await requireAuth();
  const user = currentUser.session.user;
  const profile = currentUser.profile;
  const [firstName] = getUserDisplayName(user.name, "pescarule").split(" ");
  const defaultAddress = await getDefaultAddressForUser(user.id);
  const isAdmin = profile?.role === "admin" || profile?.role === "super_admin";

  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 lg:px-6 lg:pb-32">
      <PageHeader crumbs={[{ label: "Contul meu" }]} title={`Salut, ${firstName}`} />
      <div className="flex flex-wrap gap-3">
        <Link href="/cont/comenzi" className="btn btn-primary">
          <Package aria-hidden className="h-5 w-5" />
          Comenzile mele
        </Link>
        <Link href="/favorite" className="btn btn-line">
          <Heart aria-hidden className="h-5 w-5" />
          Favorite
        </Link>
        {isAdmin && (
          <Link href="/admin" className="btn btn-line">
            <Shield aria-hidden className="h-5 w-5" />
            Administrare
          </Link>
        )}
        <SignOutButton label="Ieși din cont" />
      </div>

      <div className="mt-12 grid gap-12 lg:mt-16 lg:grid-cols-[1fr_1.35fr] lg:gap-20">
        <section>
          <h2 className="section-title mb-5">Datele tale</h2>
          <ProfileForm
            initialEmail={user.email}
            initialName={user.name ?? ""}
            initialPhone={profile?.phone ?? ""}
          />
        </section>
        <section>
          <h2 className="section-title">Unde îți trimitem comenzile</h2>
          <p className="mb-5 mt-2 text-[16px]">
            Adresa apare singură în formular la următoarea comandă.
          </p>
          <AddressForm
            initialValues={{
              fullName: defaultAddress?.fullName ?? user.name ?? "",
              phone: defaultAddress?.phone ?? profile?.phone ?? "",
              street: defaultAddress?.street ?? "",
              city: defaultAddress?.city ?? "",
              region: defaultAddress?.region ?? "",
              postalCode: defaultAddress?.postalCode ?? "",
              country: defaultAddress?.country ?? "Moldova",
            }}
          />
        </section>
      </div>
    </div>
  );
}
