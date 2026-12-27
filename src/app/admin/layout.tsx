import { count, eq } from "drizzle-orm";
import { AdminBottomBar, AdminSidebar } from "@/components/admin/admin-sidebar";
import { AdminBackLink } from "@/components/admin/breadcrumbs";
import { requireAdmin } from "@/lib/auth/helpers";
import { getUserDisplayName } from "@/lib/auth/user-display";
import { db } from "@/lib/db";
import { orders } from "@/lib/db/schema";
import { noIndexMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin",
  ...noIndexMetadata,
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { session } = await requireAdmin();
  const [{ n: waiting }] = await db
    .select({ n: count() })
    .from(orders)
    .where(eq(orders.status, "pending"));
  const menu = { userName: getUserDisplayName(session.user.name), waiting };

  return (
    <div className="flex min-h-screen bg-[var(--color-surface)] text-[var(--color-primary)]">
      <AdminSidebar {...menu} />
      <main className="min-w-0 flex-1 px-4 pb-28 pt-6 sm:px-6 lg:px-10 lg:pb-16 lg:pt-10">
        <div className="mx-auto max-w-6xl">
          <AdminBackLink />
          {children}
        </div>
      </main>
      <AdminBottomBar {...menu} />
    </div>
  );
}
