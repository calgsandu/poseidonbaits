import Link from "next/link";
import { ArrowRight, MapPinHouse, Shield } from "lucide-react";
import { AddressForm } from "@/components/account/address-form";
import { ProfileForm } from "@/components/account/profile-form";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { requireAuth } from "@/lib/auth/helpers";
import { getUserDisplayName, getUserInitials } from "@/lib/auth/user-display";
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
  const initials = getUserInitials(user.name, user.email);
  const displayName = getUserDisplayName(user.name);
  const defaultAddress = await getDefaultAddressForUser(user.id);
  const isAdmin = profile?.role === "admin" || profile?.role === "super_admin";

  return (
    <div className="min-h-[calc(100vh-11rem)] bg-[var(--color-surface)] text-[var(--color-primary)]">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 lg:px-6 lg:py-14">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-primary)] text-xl font-bold text-white shadow-sm">
              {initials}
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--color-primary-light)]">
                Cont activ
              </p>
              <h1 className="mt-1 font-display text-3xl uppercase tracking-[0.05em] sm:text-4xl">
                {displayName}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            {isAdmin ? (
              <Link
                href="/admin"
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3 text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)] transition hover:bg-sky-100"
              >
                <Shield className="h-3.5 w-3.5" />
                Admin
              </Link>
            ) : null}
            <Link
              href="/cont/comenzi"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[var(--color-primary)] px-5 text-sm font-bold uppercase tracking-wider text-white! transition hover:bg-[var(--color-primary-hover)]"
            >
              Comenzile mele
              <ArrowRight className="h-4 w-4" />
            </Link>
            <SignOutButton
              label="Ieșire"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-rose-200 bg-white px-3 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>
        </header>

        <section className="rounded-[2rem] border border-black/5 bg-white p-6 shadow-sm sm:p-7">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--color-primary-light)]">
              Date cont
            </p>
            <h2 className="mt-2 font-display text-2xl uppercase tracking-[0.05em] sm:text-3xl">
              Profil
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--color-text-muted)]">
              Numele se sincronizează cu sesiunea curentă, iar telefonul rămâne
              disponibil pentru checkout și comunicare.
            </p>
          </div>

          <div className="mt-6">
            <ProfileForm
              initialEmail={user.email}
              initialName={user.name ?? ""}
              initialPhone={profile?.phone ?? ""}
            />
          </div>
        </section>

        <section className="rounded-[2rem] border border-black/5 bg-white p-6 shadow-sm sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--color-primary-light)]">
                Date de livrare
              </p>
              <h2 className="mt-2 font-display text-2xl uppercase tracking-[0.05em] sm:text-3xl">
                Adresa principală
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--color-text-muted)]">
                Această adresă va fi precompletată atunci când plasezi comenzi noi.
              </p>
            </div>
            <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-surface)] text-[var(--color-primary)] sm:flex">
              <MapPinHouse className="h-5 w-5" />
            </div>
          </div>

          <div className="mt-6">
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
          </div>
        </section>
      </div>
    </div>
  );
}
