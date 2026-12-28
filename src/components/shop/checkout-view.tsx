"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { placeOrder } from "@/actions/orders";
import {
  FreeShippingBar,
  OrderTotals,
  ProductThumb,
} from "@/components/shop/order-parts";
import { EmptyState } from "@/components/ui/page-header";
import { TextField } from "@/components/ui/text-field";
import { formatPrice } from "@/lib/format";
import { useCartStore } from "@/lib/stores/cart-store";
import { refreshCartStore, useFreshCart } from "@/lib/stores/use-fresh-cart";
import { useHydrated } from "@/lib/stores/use-hydrated";
import { getShippingCost, type ShippingRates } from "@/lib/shipping";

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
  // State only blocks a second click after the next render; this blocks it now.
  const sending = useRef(false);

  if (!hydrated) {
    return <div className="h-96 animate-pulse rounded-2xl bg-[var(--color-surface)]" />;
  }

  if (items.length === 0) {
    // The cart is emptied as soon as the order is stored, before the next page.
    return isSubmitting ? (
      <EmptyState title="Comanda a ajuns la noi">Deschidem confirmarea.</EmptyState>
    ) : (
      <EmptyState
        title="Încă nu ai nimic în coș"
        action={
          <Link href="/magazin" className="btn btn-primary">
            Alege nada
          </Link>
        }
      />
    );
  }

  const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
  const shippingCost = getShippingCost(subtotal, shipping);
  const total = subtotal + shippingCost;

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (sending.current) return;

    setError(null);
    if (!acceptedLegal) {
      setError(
        "Bifează că accepți termenii și politica de confidențialitate, apoi trimite din nou.",
      );
      return;
    }
    sending.current = true;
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
      })),
      shownShipping: shipping,
      shownSubtotal: subtotal,
    };

    startTransition(async () => {
      // Without an answer the order may still have been stored.
      const result = await placeOrder(payload).catch(() => null);
      if (!result) {
        setError(
          "S-a întrerupt legătura și nu știm dacă a ajuns comanda. Uită-te pe email sau sună-ne înainte să o trimiți din nou.",
        );
        setIsSubmitting(false);
        sending.current = false;
        return;
      }
      if (!result.ok) {
        setError(result.error);
        setIsSubmitting(false);
        sending.current = false;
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

  const busy = pending || isSubmitting;
  const legalLink = (href: string, text: string) => (
    <Link href={href} target="_blank" className="font-semibold underline underline-offset-2">
      {text}
    </Link>
  );

  return (
    <form
      onSubmit={onSubmit}
      aria-busy={busy}
      className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_25rem] lg:gap-14"
    >
      <div className="grid gap-10">
        <section>
          <h2 className="section-title mb-5">Cine primește coletul</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField
              label="Nume și prenume"
              required
              value={form.fullName}
              onChange={update("fullName")}
              autoComplete="name"
            />
            <TextField
              label="Telefon"
              required
              type="tel"
              value={form.phone}
              onChange={update("phone")}
              autoComplete="tel"
              hint="Te sunăm ca să confirmăm comanda."
            />
            <TextField
              className="sm:col-span-2"
              label="Email"
              required
              type="email"
              value={form.email}
              onChange={update("email")}
              autoComplete="email"
            />
          </div>
        </section>

        <section>
          <h2 className="section-title mb-5">Unde îl trimitem</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField
              className="sm:col-span-2"
              label="Strada, numărul, blocul, apartamentul"
              required
              value={form.street}
              onChange={update("street")}
              autoComplete="street-address"
            />
            <TextField
              label="Orașul sau satul"
              required
              value={form.city}
              onChange={update("city")}
              autoComplete="address-level2"
            />
            <TextField
              label="Raionul"
              value={form.region}
              onChange={update("region")}
              autoComplete="address-level1"
            />
            <TextField
              label="Cod poștal"
              value={form.postalCode}
              onChange={update("postalCode")}
              autoComplete="postal-code"
            />
            <TextField label="Țara" readOnly value="Moldova" />
            <TextField
              multiline
              className="sm:col-span-2"
              label="Ceva de știut despre comandă"
              value={form.notes}
              onChange={update("notes")}
              maxLength={1000}
            />
          </div>

          {isAuthenticated && (
            <label className="mt-5 flex cursor-pointer items-start gap-3 text-[16px]">
              <input
                type="checkbox"
                checked={saveAddress}
                onChange={(e) => setSaveAddress(e.target.checked)}
                className="mt-0.5 h-5 w-5 shrink-0"
              />
              {hasDefaultAddress
                ? "Pune adresa asta ca adresă principală în contul meu"
                : "Ține minte adresa în contul meu"}
            </label>
          )}
        </section>
      </div>

      <aside className="self-start rounded-2xl bg-[var(--color-surface)] p-5 sm:p-6 lg:sticky lg:top-[calc(var(--header-h)+1.5rem)]">
        <div className="mb-4 flex items-baseline justify-between gap-3">
          <h2 className="font-display text-2xl uppercase leading-none sm:text-3xl">Comanda ta</h2>
          <Link href="/cos" className="py-1 text-[15px] font-semibold underline underline-offset-4">
            Schimbă
          </Link>
        </div>

        <ul className="grid gap-3">
          {items.map((item) => (
            <li key={item.key} className="flex items-center gap-3">
              <ProductThumb imageUrl={item.imageUrl} className="h-14 w-14" />
              <div className="min-w-0 flex-1 leading-tight">
                <p className="font-bold">{item.name}</p>
                <p className="mt-1 text-sm">
                  {item.quantity} × {formatPrice(item.unitPrice)} lei
                  {item.optionsLabel && `, ${item.optionsLabel}`}
                </p>
              </div>
              <p className="shrink-0 font-bold">
                {formatPrice(item.unitPrice * item.quantity)} lei
              </p>
            </li>
          ))}
        </ul>

        <div className="my-5 border-t border-[var(--color-primary)]/15 pt-5">
          <FreeShippingBar subtotal={subtotal} shipping={shipping} />
        </div>
        <OrderTotals subtotal={subtotal} shippingCost={shippingCost} total={total} />

        <label className="mt-6 flex cursor-pointer items-start gap-3 text-[15px] leading-snug">
          <input
            type="checkbox"
            required
            checked={acceptedLegal}
            onChange={(event) => setAcceptedLegal(event.target.checked)}
            className="mt-px h-5 w-5 shrink-0"
          />
          <span>
            Sunt de acord cu {legalLink("/termeni-si-conditii", "termenii și condițiile")},{" "}
            {legalLink("/politica-de-confidentialitate", "politica de confidențialitate")} și{" "}
            {legalLink("/livrare", "condițiile de livrare")}.
          </span>
        </label>

        {error && (
          <p role="alert" className="mt-4 rounded-xl bg-rose-100 px-4 py-3 text-[15px] font-semibold text-rose-900">
            {error}
          </p>
        )}

        <button type="submit" disabled={busy} className="btn btn-neon mt-5 h-12 w-full text-base sm:h-14 sm:text-[17px]">
          {busy ? "Trimitem comanda..." : "Trimite comanda"}
        </button>
      </aside>
    </form>
  );
}
