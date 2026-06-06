import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, PackageSearch } from "lucide-react";
import { requireAuth } from "@/lib/auth/helpers";
import { getOrdersForUser } from "@/lib/db/account-queries";
import { noIndexMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Comenzile mele",
  ...noIndexMetadata,
};

const PLACEHOLDER = "/backgroundcategorii.png";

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
      <div className="mx-auto max-w-7xl px-4 py-10 lg:px-6 lg:py-14">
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
              const itemCount = order.items.reduce(
                (sum, i) => sum + i.quantity,
                0,
              );

              return (
                <article
                  key={order.id}
                  className="motion-card overflow-hidden rounded-[2rem] border border-black/5 bg-white shadow-sm hover:shadow-lg"
                >
                  <div className="flex flex-col gap-4 border-b border-black/5 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                    <div className="grid gap-4 min-[480px]:grid-cols-2 sm:flex sm:flex-wrap sm:items-center sm:gap-5">
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--color-primary-light)]">
                          Număr comandă
                        </p>
                        <h2 className="mt-1 break-words font-display text-xl uppercase tracking-[0.05em] sm:text-3xl">
                          {order.orderNumber}
                        </h2>
                      </div>
                      <div className="hidden h-10 w-px bg-black/10 sm:block" />
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--color-text-muted)]">
                          Dată
                        </p>
                        <p className="mt-1 text-sm font-semibold break-words">
                          {formatDate(order.createdAt)}
                        </p>
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--color-text-muted)]">
                          Total
                        </p>
                        <p className="mt-1 text-sm font-semibold break-words">
                          {formatMoney(order.total, order.currency)}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`inline-flex w-fit items-center rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${status.className}`}
                    >
                      {status.label}
                    </span>
                  </div>

                  <div className="p-4 sm:p-6">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--color-text-muted)]">
                      Produse ({itemCount})
                    </p>
                    {order.items.length === 0 ? (
                      <p className="mt-3 text-sm text-[var(--color-text-muted)]">
                        Produsele acestei comenzi nu mai sunt disponibile.
                      </p>
                    ) : (
                      <ul className="mt-3 grid gap-3">
                        {order.items.map((item) => (
                          <li
                            key={item.id}
                            className="flex flex-col gap-3 rounded-2xl bg-[var(--color-surface)] p-3 min-[480px]:flex-row min-[480px]:items-center min-[480px]:gap-4"
                          >
                            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-white">
                              <Image
                                src={item.imageUrl ?? PLACEHOLDER}
                                alt={item.productName}
                                fill
                                sizes="56px"
                                className="object-cover"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-semibold leading-tight break-words">
                                {item.productName}
                              </p>
                              {item.variantInfo && (
                                <p className="mt-1 text-xs leading-relaxed break-words text-[var(--color-text-muted)]">
                                  {item.variantInfo}
                                </p>
                              )}
                              <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                                {item.quantity} × {formatMoney(item.unitPrice, order.currency)}
                              </p>
                            </div>
                            <p className="text-sm font-semibold min-[480px]:shrink-0">
                              {formatMoney(item.totalPrice, order.currency)}
                            </p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
