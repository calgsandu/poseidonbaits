import Link from "next/link";
import {
  OrderTrack,
  ProductThumb,
  StatusBadge,
} from "@/components/shop/order-parts";
import { EmptyState, PageHeader } from "@/components/ui/page-header";
import { requireAuth } from "@/lib/auth/helpers";
import { getOrdersForUser } from "@/lib/db/account-queries";
import { formatDate, formatPrice } from "@/lib/format";
import { noIndexMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Comenzile mele",
  ...noIndexMetadata,
};

const DONE = ["delivered", "cancelled", "refunded"];

export default async function AccountOrdersPage() {
  const currentUser = await requireAuth();
  const orders = await getOrdersForUser(currentUser.session.user.id);

  return (
    <div className="mx-auto max-w-5xl px-4 pb-24 lg:px-6 lg:pb-32">
      <PageHeader
        crumbs={[{ label: "Contul meu", href: "/cont" }, { label: "Comenzi" }]}
        title="Comenzile mele"
      />

      {orders.length === 0 ? (
        <EmptyState
          title="Încă nu ai comandat nimic"
          action={
            <Link href="/magazin" className="btn btn-primary">
              Alege nada
            </Link>
          }
        >
          După prima comandă vezi aici pe unde e și ce ai luat.
        </EmptyState>
      ) : (
        <ul className="grid gap-12">
          {orders.map((order) => (
            <li key={order.id} className="border-t-[3px] border-[var(--color-primary)] pt-5">
              <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                <h2 className="font-display text-3xl uppercase leading-none sm:text-4xl">
                  {formatDate(order.createdAt)}
                </h2>
                <p className="font-display text-3xl leading-none sm:text-4xl">
                  {formatPrice(Number(order.total))} lei
                </p>
              </div>
              <p className="mt-1.5 text-[15px] text-[var(--color-text-muted)]">
                Numărul {order.orderNumber}
              </p>

              <div className="mt-6">
                {DONE.includes(order.status) ? (
                  <StatusBadge status={order.status} />
                ) : (
                  <OrderTrack status={order.status} />
                )}
              </div>

              <ul className="mt-6 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                {order.items.map((item) => (
                  <li key={item.id} className="flex items-center gap-3">
                    <ProductThumb name={item.productName} imageUrl={item.imageUrl} />
                    <div className="min-w-0 leading-tight">
                      <p className="break-words font-bold">{item.productName}</p>
                      <p className="mt-1 text-[15px] text-[var(--color-text-muted)]">
                        {item.quantity} × {formatPrice(Number(item.unitPrice))} lei
                        {item.variantInfo && `, ${item.variantInfo}`}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
