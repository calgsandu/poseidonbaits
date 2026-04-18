import Link from "next/link";
import { ArrowRight, Mail, MapPinHouse, Phone, UserRound } from "lucide-react";
import { AddressForm } from "@/components/account/address-form";
import { ProfileForm } from "@/components/account/profile-form";
import { requireAuth } from "@/lib/auth/helpers";
import { getUserDisplayName, getUserInitials } from "@/lib/auth/user-display";
import { getDefaultAddressForUser } from "@/lib/db/account-queries";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Contul meu — Poseidon Baits",
};

export default async function AccountPage() {
  const currentUser = await requireAuth();
  const user = currentUser.session.user;
  const profile = currentUser.profile;
  const initials = getUserInitials(user.name, user.email);
  const displayName = getUserDisplayName(user.name);
  const defaultAddress = await getDefaultAddressForUser(user.id);

  return (
    <div className="min-h-[calc(100vh-11rem)] bg-[var(--color-surface)] text-[var(--color-primary)]">
      <div className="mx-auto max-w-7xl px-4 py-10 lg:px-6 lg:py-14">
        <section className="overflow-hidden rounded-[2rem] bg-[linear-gradient(135deg,var(--color-primary-dark),var(--color-primary)_55%,#0b4e7c)] px-6 py-7 text-white shadow-2xl shadow-black/10 sm:px-8 lg:px-10 lg:py-9">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-4 sm:items-center">
              <div className="flex h-18 w-18 shrink-0 items-center justify-center rounded-[1.5rem] border border-white/10 bg-white/12 text-2xl font-semibold backdrop-blur">
                {initials}
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--color-secondary)]">
                  Cont activ
                </p>
                <h1 className="mt-2 font-display text-4xl uppercase leading-none tracking-[0.06em] sm:text-5xl">
                  Datele tale
                </h1>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/78 sm:text-base">
                  Actualizează rapid profilul și adresa principală de livrare, fără
                  să treci printr-un dashboard separat.
                </p>
              </div>
            </div>

            <Link
              href="/cont/comenzi"
              className="inline-flex h-12 items-center justify-center gap-2 self-start rounded-full border border-white/15 bg-white/10 px-5 text-sm font-bold uppercase tracking-wider text-white transition hover:bg-white/18"
            >
              Comenzile mele
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-7 grid gap-3 sm:grid-cols-3">
            <div className="rounded-[1.5rem] border border-white/10 bg-white/8 px-4 py-4 backdrop-blur">
              <div className="flex items-center gap-3">
                <UserRound className="h-4 w-4 text-[var(--color-secondary)]" />
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-white/65">
                  Nume
                </span>
              </div>
              <p className="mt-3 text-base font-semibold">{displayName}</p>
            </div>
            <div className="rounded-[1.5rem] border border-white/10 bg-white/8 px-4 py-4 backdrop-blur">
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-[var(--color-secondary)]" />
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-white/65">
                  Email
                </span>
              </div>
              <p className="mt-3 break-all text-base font-semibold">{user.email}</p>
            </div>
            <div className="rounded-[1.5rem] border border-white/10 bg-white/8 px-4 py-4 backdrop-blur">
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-[var(--color-secondary)]" />
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-white/65">
                  Telefon
                </span>
              </div>
              <p className="mt-3 text-base font-semibold">
                {profile?.phone || "Adaugă telefonul pentru livrare rapidă"}
              </p>
            </div>
          </div>
        </section>

        <div className="mt-8 grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
          <section className="rounded-[2rem] border border-black/5 bg-white p-6 shadow-sm sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--color-primary-light)]">
                  Date cont
                </p>
                <h2 className="mt-2 font-display text-3xl uppercase tracking-[0.05em]">
                  Profil
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-muted)]">
                  Numele se sincronizează cu sesiunea curentă, iar telefonul rămâne
                  disponibil pentru checkout și comunicare.
                </p>
              </div>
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
                <h2 className="mt-2 font-display text-3xl uppercase tracking-[0.05em]">
                  Adresa principală
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-muted)]">
                  Această adresă va fi precompletată atunci când plasezi comenzi noi.
                </p>
              </div>
              <div className="hidden h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-surface)] text-[var(--color-primary)] sm:flex">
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
    </div>
  );
}
