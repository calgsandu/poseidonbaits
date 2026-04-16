import { CheckoutView } from "@/components/shop/checkout-view";

export const metadata = {
  title: "Finalizare comandă — Poseidon Baits",
};

export default function CheckoutPage() {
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
          <CheckoutView />
        </div>
      </div>
    </div>
  );
}
