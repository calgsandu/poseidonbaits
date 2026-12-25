"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { placeOrder } from "@/actions/orders";
import { useCartStore } from "@/lib/stores/cart-store";
import { refreshCartStore, useFreshCart } from "@/lib/stores/use-fresh-cart";
import { useHydrated } from "@/lib/stores/use-hydrated";
import { getShippingCost, type ShippingRates } from "@/lib/shipping";

const PLACEHOLDER = "/backgroundcategorii.webp";

type FormState = {
  email: string;
  fullName: string;
  phone: string;
  street: string;
  city: string;
  region: string;
  postalCode: string;
  notes: string;
};

const emptyForm: FormState = {
  email: "",
  fullName: "",
  phone: "",
  street: "",
  city: "",
  region: "",
  postalCode: "",
  notes: "",
};

type CheckoutViewProps = {
  shipping: ShippingRates;
  initialValues?: FormState | null;
  isAuthenticated?: boolean;
  hasDefaultAddress?: boolean;
};

export function CheckoutView({
  shipping,
  initialValues,
  isAuthenticated = false,
  hasDefaultAddress = false,
}: CheckoutViewProps) {
  useFreshCart();
  const hydrated = useHydrated();
  const items = useCartStore((s) => s.items);
  const clear = useCartStore((s) => s.clear);
  const router = useRouter();
  const [form, setForm] = useState<FormState>(
    () => initialValues ?? emptyForm,
  );
  const [saveAddress, setSaveAddress] = useState<boolean>(!hasDefaultAddress);
  const [acceptedLegal, setAcceptedLegal] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pending, startTransition] = useTransition();

  if (!hydrated) {
    return <div className="h-64 rounded-2xl bg-white ring-1 ring-black/5" />;
  }

  if (pending || isSubmitting) {
    return (
      <div className="flex min-h-[420px] flex-col items-center justify-center rounded-2xl bg-white p-10 text-center shadow-sm ring-1 ring-black/5">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[var(--color-surface)] border-t-[var(--color-primary)]" />
        <p className="mt-5 font-display text-xl uppercase tracking-wide">
          Verificăm comanda
        </p>
        <p className="mt-2 max-w-md text-sm text-[var(--color-text-muted)]">
          Te redirecționăm imediat ce checkout-ul este confirmat.
        </p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-black/10 bg-white py-16 text-center">
        <p className="font-display text-xl uppercase tracking-wide">
          Coșul este gol
        </p>
        <p className="mt-2 text-sm text-[var(--color-text-muted)]">
          Adaugă produse în coș pentru a finaliza comanda.
        </p>
        <Link
          href="/magazin"
          className="mt-5 inline-flex h-11 items-center justify-center rounded-full bg-[var(--color-primary)] px-6 text-sm font-bold text-white! transition hover:bg-[var(--color-primary-hover)] hover:text-white visited:text-white focus-visible:text-white"
        >
          Vezi produsele
        </Link>
      </div>
    );
  }

  const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
  const shippingCost = getShippingCost(subtotal, shipping);
  const freeShipping = shippingCost === 0;
  const total = subtotal + shippingCost;

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pending || isSubmitting) return;

    setError(null);
    if (!acceptedLegal) {
      setError(
        "Pentru a plasa comanda trebuie sa accepti termenii si politica de confidentialitate.",
      );
      return;
    }
    setIsSubmitting(true);
    const payload = {
      email: form.email.trim(),
      fullName: form.fullName.trim(),
      phone: form.phone.trim(),
      street: form.street.trim(),
      city: form.city.trim(),
      region: form.region.trim() || null,
      postalCode: form.postalCode.trim() || null,
      country: "Moldova",
      notes: form.notes.trim() || null,
      saveAddress: isAuthenticated && saveAddress,
      items: items.map((i) => ({
        productId: i.productId,
        variantId: i.variantId,
        quantity: i.quantity,
        optionsLabel: i.optionsLabel,
      })),
      shownShipping: shipping,
      shownSubtotal: subtotal,
    };

    startTransition(async () => {
      const result = await placeOrder(payload);
      if (!result.ok) {
        setError(result.error);
        setIsSubmitting(false);
        // A product or shipping price may be what changed: load the current ones.
        router.refresh();
        void refreshCartStore();
        return;
      }
      clear();
      router.push(
        `/checkout/confirmare/${result.orderNumber}?token=${encodeURIComponent(
          result.accessToken,
        )}`,
      );
    });
  };

  const update = (key: keyof FormState) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((prev) => ({ ...prev, [key]: e.target.value }));

  return (
    <form onSubmit={onSubmit} className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <div className="flex flex-col gap-6">
        <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5">
          <h2 className="font-display text-xl uppercase tracking-wide">
            Date de contact
          </h2>
          {isAuthenticated && (
            <p className="mt-2 text-xs text-[var(--color-text-muted)]">
              Datele sunt pre-completate din contul tău. Le poți ajusta pentru
              această comandă.
            </p>
          )}
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field
              label="Nume complet"
              required
              value={form.fullName}
              onChange={update("fullName")}
              autoComplete="name"
            />
            <Field
              label="Telefon"
              required
              type="tel"
              value={form.phone}
              onChange={update("phone")}
              autoComplete="tel"
            />
            <div className="sm:col-span-2">
              <Field
                label="Email"
                required
                type="email"
                value={form.email}
                onChange={update("email")}
                autoComplete="email"
              />
            </div>
          </div>
        </section>

        <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5">
          <h2 className="font-display text-xl uppercase tracking-wide">
            Adresă de livrare
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Field
                label="Stradă, număr, bloc, ap."
                required
                value={form.street}
                onChange={update("street")}
                autoComplete="street-address"
              />
            </div>
            <Field
              label="Oraș / localitate"
              required
              value={form.city}
              onChange={update("city")}
              autoComplete="address-level2"
            />
            <Field
              label="Raion / regiune"
              value={form.region}
              onChange={update("region")}
              autoComplete="address-level1"
            />
            <Field
              label="Cod poștal"
              value={form.postalCode}
              onChange={update("postalCode")}
              autoComplete="postal-code"
            />
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-[var(--color-text-muted)]">
                Țară
              </label>
              <input
                readOnly
                value="Moldova"
                className="h-11 rounded-xl border border-black/10 bg-[var(--color-surface)] px-4 text-sm text-[var(--color-text-muted)]"
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="text-xs font-semibold text-[var(--color-text-muted)]">
              Note pentru comandă (opțional)
            </label>
            <textarea
              value={form.notes}
              onChange={update("notes")}
              rows={3}
              maxLength={1000}
              className="mt-1.5 w-full rounded-xl border border-black/10 bg-white px-4 py-2.5 text-sm focus:border-[var(--color-primary)] focus:outline-none"
            />
          </div>

          {isAuthenticated && (
            <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl border border-black/10 bg-[var(--color-surface)] p-3.5 text-sm">
              <input
                type="checkbox"
                checked={saveAddress}
                onChange={(e) => setSaveAddress(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--color-primary)]"
              />
              <span>
                <span className="font-semibold">
                  {hasDefaultAddress
                    ? "Actualizează adresa principală din contul meu"
                    : "Salvează adresa în contul meu"}
                </span>
                <span className="mt-0.5 block text-xs text-[var(--color-text-muted)]">
                  Va fi pre-completată automat la următoarele comenzi. Poți
                  modifica oricând din secțiunea Cont.
                </span>
              </span>
            </label>
          )}
        </section>
      </div>

      <aside className="lg:sticky lg:top-28 lg:self-start">
        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5">
          <h2 className="font-display text-xl uppercase tracking-wide">
            Comanda ta
          </h2>

          <ul className="mt-4 flex flex-col gap-3">
            {items.map((item) => (
              <li key={item.key} className="flex gap-3">
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-[var(--color-surface)]">
                  <Image
                    src={item.imageUrl ?? PLACEHOLDER}
                    alt={item.name}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                </div>
                <div className="flex min-w-0 flex-1 flex-col">
                  <p className="truncate text-sm font-semibold">
                    {item.name}
                  </p>
                  {item.optionsLabel && (
                    <p className="truncate text-[11px] text-[var(--color-text-muted)]">
                      {item.optionsLabel}
                    </p>
                  )}
                  <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                    {item.quantity} × {item.unitPrice} lei
                  </p>
                </div>
                <div className="shrink-0 text-sm font-semibold">
                  {item.unitPrice * item.quantity} lei
                </div>
              </li>
            ))}
          </ul>

          <dl className="mt-5 space-y-2.5 border-t border-black/10 pt-5 text-sm">
            <div className="flex justify-between">
              <dt className="text-[var(--color-text-muted)]">Subtotal</dt>
              <dd className="font-semibold">{subtotal} lei</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[var(--color-text-muted)]">Livrare</dt>
              <dd className="font-semibold">
                {freeShipping ? "Gratuită" : `${shippingCost} lei`}
              </dd>
            </div>
            <div className="flex items-baseline justify-between border-t border-black/10 pt-3">
              <dt className="font-display text-base uppercase tracking-wide">Total</dt>
              <dd className="font-display text-2xl">{total} lei</dd>
            </div>
          </dl>

          {error && (
            <p className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {error}
            </p>
          )}

          <label className="mt-5 flex items-start gap-3 rounded-xl border border-black/10 bg-[var(--color-surface)] p-3 text-xs leading-5 text-[var(--color-text-muted)]">
            <input
              type="checkbox"
              required
              checked={acceptedLegal}
              onChange={(event) => setAcceptedLegal(event.target.checked)}
              className="mt-1 h-4 w-4 shrink-0 accent-[var(--color-primary)]"
            />
            <span>
              Accept{" "}
              <Link
                href="/termeni-si-conditii"
                target="_blank"
                className="font-semibold text-[var(--color-primary)] underline"
              >
                termenii si conditiile
              </Link>
              ,{" "}
              <Link
                href="/politica-de-confidentialitate"
                target="_blank"
                className="font-semibold text-[var(--color-primary)] underline"
              >
                politica de confidentialitate
              </Link>{" "}
              si informatiile privind{" "}
              <Link
                href="/livrare"
                target="_blank"
                className="font-semibold text-[var(--color-primary)] underline"
              >
                livrarea
              </Link>
              .
            </span>
          </label>

          <button
            type="submit"
            disabled={pending || isSubmitting || !acceptedLegal}
            className="mt-6 flex h-12 w-full items-center justify-center rounded-full bg-[var(--color-primary)] text-sm font-bold text-white transition hover:bg-[var(--color-primary-hover)] hover:text-white focus-visible:text-white disabled:cursor-not-allowed disabled:opacity-60 disabled:text-white"
          >
            {pending || isSubmitting ? "Se procesează..." : "Plasează comanda"}
          </button>
          <Link
            href="/cos"
            className="mt-3 block text-center text-xs font-semibold text-[var(--color-text-muted)] transition hover:text-[var(--color-primary)]"
          >
            Înapoi la coș
          </Link>
        </div>
      </aside>
    </form>
  );
}

type FieldProps = {
  label: string;
  required?: boolean;
  type?: string;
  autoComplete?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
};

function Field({ label, required, type = "text", autoComplete, value, onChange }: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-semibold text-[var(--color-text-muted)]">
        {label} {required && <span className="text-rose-500">*</span>}
      </label>
      <input
        type={type}
        required={required}
        autoComplete={autoComplete}
        value={value}
        onChange={onChange}
        className="h-11 rounded-xl border border-black/10 bg-white px-4 text-sm focus:border-[var(--color-primary)] focus:outline-none"
      />
    </div>
  );
}
