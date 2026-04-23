import { count, eq } from "drizzle-orm";
import { FolderTree, Package, ShoppingBag, FileText } from "lucide-react";
import { db } from "@/lib/db";
import {
  blogPosts,
  categories,
  orders,
  products,
} from "@/lib/db/schema";
import { Card, PageHeader } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

async function getStats() {
  const [[p], [c], [o], [pendingOrders], [b]] = await Promise.all([
    db.select({ n: count() }).from(products),
    db.select({ n: count() }).from(categories),
    db.select({ n: count() }).from(orders),
    db
      .select({ n: count() })
      .from(orders)
      .where(eq(orders.status, "pending")),
    db.select({ n: count() }).from(blogPosts),
  ]);

  return {
    products: p?.n ?? 0,
    categories: c?.n ?? 0,
    orders: o?.n ?? 0,
    pendingOrders: pendingOrders?.n ?? 0,
    blogPosts: b?.n ?? 0,
  };
}

export default async function AdminDashboardPage() {
  let stats;
  try {
    stats = await getStats();
  } catch {
    stats = {
      products: 0,
      categories: 0,
      orders: 0,
      pendingOrders: 0,
      blogPosts: 0,
    };
  }

  const cards = [
    {
      label: "Produse",
      value: stats.products,
      icon: Package,
      hint: "Total în catalog",
    },
    {
      label: "Categorii",
      value: stats.categories,
      icon: FolderTree,
      hint: "Structura magazinului",
    },
    {
      label: "Comenzi",
      value: stats.orders,
      icon: ShoppingBag,
      hint: `${stats.pendingOrders} în așteptare`,
    },
    {
      label: "Articole blog",
      value: stats.blogPosts,
      icon: FileText,
      hint: "Publicate și ciorne",
    },
  ];

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Vedere de ansamblu asupra magazinului."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, hint }) => (
          <Card key={label}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--color-primary-light)]">
                  {label}
                </p>
                <p className="mt-2 font-display text-4xl text-[var(--color-primary)]">
                  {value}
                </p>
                <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                  {hint}
                </p>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-surface)] text-[var(--color-primary)]">
                <Icon className="h-5 w-5" />
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
