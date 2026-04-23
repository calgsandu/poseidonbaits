import { requireAdmin } from "@/lib/auth/helpers";
import {
  AdminMobileMenu,
  AdminSidebar,
} from "@/components/admin/admin-sidebar";
import { getUserDisplayName, getUserInitials } from "@/lib/auth/user-display";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin — Poseidon Baits",
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const currentUser = await requireAdmin();
  const user = currentUser.session.user;
  const displayName = getUserDisplayName(user.name);
  const initials = getUserInitials(user.name, user.email);

  return (
    <div className="flex min-h-screen bg-[var(--color-surface)] text-[var(--color-primary)]">
      <AdminSidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-black/5 bg-white px-4 py-3 sm:px-6 sm:py-4">
          <div className="flex items-center gap-3">
            <AdminMobileMenu />
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--color-primary-light)] sm:text-xs">
                Panou administrativ
              </p>
              <p className="mt-0.5 text-xs text-[var(--color-text-muted)] sm:text-sm">
                {currentUser.profile?.role === "super_admin"
                  ? "Super Admin"
                  : "Admin"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold">{displayName}</p>
              <p className="text-xs text-[var(--color-text-muted)]">
                {user.email}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-primary)] text-sm font-bold text-white">
              {initials}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
