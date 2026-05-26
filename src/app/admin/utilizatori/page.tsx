import { and, count, desc, eq, ilike, or, type SQL } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  neonAuthUsers,
  userProfiles,
  userRoleEnum,
} from "@/lib/db/schema";
import { requireAdmin } from "@/lib/auth/helpers";
import { Badge, Card, PageHeader } from "@/components/admin/ui";
import { FiltersBar } from "@/components/admin/filters-bar";
import { Pagination } from "@/components/admin/pagination";
import { UserRoleSelect } from "@/components/admin/user-role-select";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 10;

const ROLE_LABEL: Record<string, { label: string; tone: "default" | "info" | "success" }> = {
  customer: { label: "Client", tone: "default" },
  admin: { label: "Admin", tone: "info" },
  super_admin: { label: "Super admin", tone: "success" },
};

type Search = {
  q?: string;
  role?: string;
  page?: string;
};

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  const currentUser = await requireAdmin();
  const actorRole = currentUser.profile?.role;
  const canEditRoles = actorRole === "admin" || actorRole === "super_admin";
  const isSuperAdmin = actorRole === "super_admin";

  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);

  const conditions: SQL[] = [];
  if (sp.q) {
    const like = `%${sp.q}%`;
    const clause = or(
      ilike(neonAuthUsers.name, like),
      ilike(neonAuthUsers.email, like),
    );
    if (clause) conditions.push(clause);
  }
  if (sp.role && userRoleEnum.enumValues.includes(sp.role as never)) {
    conditions.push(
      eq(
        userProfiles.role,
        sp.role as (typeof userRoleEnum.enumValues)[number],
      ),
    );
  }

  const whereClause = conditions.length ? and(...conditions) : undefined;

  const [[{ n: total }], rows] = await Promise.all([
    db
      .select({ n: count() })
      .from(neonAuthUsers)
      .leftJoin(userProfiles, eq(userProfiles.userId, neonAuthUsers.id))
      .where(whereClause),
    db
      .select({
        id: neonAuthUsers.id,
        name: neonAuthUsers.name,
        email: neonAuthUsers.email,
        role: userProfiles.role,
        phone: userProfiles.phone,
        createdAt: neonAuthUsers.createdAt,
      })
      .from(neonAuthUsers)
      .leftJoin(userProfiles, eq(userProfiles.userId, neonAuthUsers.id))
      .where(whereClause)
      .orderBy(desc(neonAuthUsers.createdAt))
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE),
  ]);

  return (
    <div>
      <PageHeader
        title="Utilizatori"
        description={
          canEditRoles
            ? "Gestionează conturile și rolurile utilizatorilor."
            : "Vizualizează utilizatorii înregistrați."
        }
      />

      <FiltersBar
        basePath="/admin/utilizatori"
        searchPlaceholder="Caută după nume sau email..."
        selects={[
          {
            key: "role",
            label: "Toate rolurile",
            options: userRoleEnum.enumValues.map((r) => ({
              value: r,
              label: ROLE_LABEL[r]?.label ?? r,
            })),
          },
        ]}
      />

      <Card className="p-0!">
        <div className="hidden overflow-x-auto md:block">
          <table className="min-w-full divide-y divide-black/5 text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-[0.18em] text-[var(--color-text-muted)]">
                <th className="px-5 py-3 font-semibold">Nume</th>
                <th className="px-5 py-3 font-semibold">Email</th>
                <th className="px-5 py-3 font-semibold">Telefon</th>
                <th className="px-5 py-3 font-semibold">Înregistrat</th>
                <th className="px-5 py-3 text-right font-semibold">Rol</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {rows.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-8 text-center text-sm text-[var(--color-text-muted)]"
                  >
                    Niciun utilizator găsit.
                  </td>
                </tr>
              )}
              {rows.map((u) => {
                const role = u.role ?? "customer";
                const meta = ROLE_LABEL[role] ?? ROLE_LABEL.customer;
                const isSelf = u.id === currentUser.session.user.id;
                return (
                  <tr key={u.id} className="hover:bg-[var(--color-surface)]/60">
                    <td className="px-5 py-3 font-semibold">{u.name}</td>
                    <td className="px-5 py-3 text-[var(--color-text-muted)]">
                      {u.email}
                    </td>
                    <td className="px-5 py-3 text-[var(--color-text-muted)]">
                      {u.phone ?? "—"}
                    </td>
                    <td className="px-5 py-3 text-[var(--color-text-muted)]">
                      {new Date(u.createdAt).toLocaleDateString("ro-RO")}
                    </td>
                    <td className="px-5 py-3 text-right">
                      {canEditRoles && !isSelf && (role !== "super_admin" || isSuperAdmin) ? (
                        <UserRoleSelect
                          userId={u.id}
                          currentRole={role}
                          canAssignSuperAdmin={isSuperAdmin}
                        />
                      ) : (
                        <Badge tone={meta.tone}>{meta.label}</Badge>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="divide-y divide-black/5 md:hidden">
          {rows.length === 0 && (
            <p className="px-5 py-8 text-center text-sm text-[var(--color-text-muted)]">
              Niciun utilizator găsit.
            </p>
          )}
          {rows.map((u) => {
            const role = u.role ?? "customer";
            const meta = ROLE_LABEL[role] ?? ROLE_LABEL.customer;
            const isSelf = u.id === currentUser.session.user.id;
            return (
              <div key={u.id} className="flex flex-col gap-2 px-4 py-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold">{u.name}</p>
                    <p className="truncate text-sm text-[var(--color-text-muted)]">
                      {u.email}
                    </p>
                  </div>
                  {!canEditRoles || isSelf || (role === "super_admin" && !isSuperAdmin) ? (
                    <Badge tone={meta.tone}>{meta.label}</Badge>
                  ) : null}
                </div>
                <p className="text-xs text-[var(--color-text-muted)]">
                  {u.phone ? `📞 ${u.phone} · ` : ""}
                  Din {new Date(u.createdAt).toLocaleDateString("ro-RO")}
                </p>
                {canEditRoles && !isSelf && (role !== "super_admin" || isSuperAdmin) && (
                  <UserRoleSelect
                    userId={u.id}
                    currentRole={role}
                    canAssignSuperAdmin={isSuperAdmin}
                  />
                )}
              </div>
            );
          })}
        </div>

        <Pagination
          basePath="/admin/utilizatori"
          page={page}
          pageSize={PAGE_SIZE}
          total={total}
          searchParams={{ q: sp.q, role: sp.role }}
        />
      </Card>
    </div>
  );
}
