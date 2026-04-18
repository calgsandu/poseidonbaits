import Link from "next/link";
import { ArrowLeft, PackageSearch } from "lucide-react";
import { requireAuth } from "@/lib/auth/helpers";
import { getOrdersForUser } from "@/lib/db/account-queries";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Comenzile mele — Poseidon Baits",
};

const ORDER_STATUS: Record<
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded",
  { label: string; className: string }
> = {
  pending: {
    label: "În așteptare",
    className: "bg-amber-100 text-amber-800",
  },
  confirmed: {
    label: "Confirmată",
    className: "bg-sky-100 text-sky-800",
  },
  processing: {
    label: "În procesare",
    className: "bg-indigo-100 text-indigo-800",
  },
  shipped: {
    label: "Expediată",
    className: "bg-cyan-100 text-cyan-800",
  },
  delivered: {
    label: "Livrată",
    className: "bg-emerald-100 text-emerald-800",
  },
  cancelled: {
    label: "Anulată",
    className: "bg-rose-100 text-rose-800",
  },
  refunded: {
    label: "Rambursată",
    className: "bg-slate-200 text-slate-700",
  },
};

function formatDate(date: Date) {
  return date.toLocaleDateString("ro-RO", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatMoney(value: string, currency: string) {
  return `${Number(value).toFixed(2)} ${currency}`;
}

export default async function AccountOrdersPage() {
  const currentUser = await requireAuth();
  const orders = await getOrdersForUser(currentUser.session.user.id);

  return (
    <div className="min-h-[calc(100vh-11rem)] bg-[var(--color-surface)] text-[var(--color-primary)]">
      <div className="mx-auto max-w-6xl px-4 py-10 lg:px-6 lg:py-14">
        <Link
          href="/cont"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-primary-light)] transition hover:text-[var(--color-primary)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Înapoi la cont
        </Link>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--color-primary-light)]">
              Istoric personal
            </p>
            <h1 className="mt-2 font-display text-4xl uppercase tracking-[0.05em] sm:text-5xl">
              Comenzile mele
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--color-text-muted)]">
              Vezi rapid comenzile plasate din contul tău și stadiul lor actual.
            </p>
          </div>
          <p className="text-sm font-medium text-[var(--color-text-muted)]">
            {orders.length} {orders.length === 1 ? "comandă" : "comenzi"}
          </p>
        </div>

        {orders.length === 0 ? (
          <div className="mt-8 flex flex-col items-center rounded-[2rem] border border-dashed border-black/10 bg-white px-6 py-16 text-center shadow-sm">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--color-surface)] text-[var(--color-primary)]">
              <PackageSearch className="h-7 w-7" />
            </div>
            <h2 className="mt-5 font-display text-3xl uppercase tracking-[0.05em]">
              Nu ai încă nicio comandă
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[var(--color-text-muted)]">
              După prima comandă, aici vei vedea numărul, data, statusul și totalul.
            </p>
            <Link
              href="/magazin"
              className="mt-6 inline-flex h-12 items-center justify-center rounded-full bg-[var(--color-primary)] px-6 text-sm font-bold uppercase tracking-wider text-white! transition hover:bg-[var(--color-primary-hover)]"
            >
              Vezi produsele
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-4">
            {orders.map((order) => {
              const status = ORDER_STATUS[order.status];

              return (
                <article
                  key={order.id}
                  className="rounded-[2rem] border border-black/5 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg sm:p-6"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-primary-light)]">
                        Număr comandă
                      </p>
                      <h2 className="mt-2 font-display text-3xl uppercase tracking-[0.05em]">
                        {order.orderNumber}
                      </h2>
                    </div>

                    <span
                      className={`inline-flex w-fit items-center rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${status.className}`}
                    >
                      {status.label}
                    </span>
                  </div>

                  <dl className="mt-6 grid gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl bg-[var(--color-surface)] px-4 py-3">
                      <dt className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-text-muted)]">
                        Dată
                      </dt>
                      <dd className="mt-2 text-sm font-semibold">{formatDate(order.createdAt)}</dd>
                    </div>
                    <div className="rounded-2xl bg-[var(--color-surface)] px-4 py-3">
                      <dt className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-text-muted)]">
                        Total
                      </dt>
                      <dd className="mt-2 text-sm font-semibold">
                        {formatMoney(order.total, order.currency)}
                      </dd>
                    </div>
                    <div className="rounded-2xl bg-[var(--color-surface)] px-4 py-3">
                      <dt className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-text-muted)]">
                        Cont
                      </dt>
                      <dd className="mt-2 text-sm font-semibold">Comandă salvată în profil</dd>
                    </div>
                  </dl>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
