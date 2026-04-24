"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { updateUserRole } from "@/actions/admin-users";

const ROLES = [
  { value: "customer", label: "Client" },
  { value: "admin", label: "Admin" },
  { value: "super_admin", label: "Super admin" },
] as const;

type Role = (typeof ROLES)[number]["value"];

type Props = {
  userId: string;
  currentRole: Role;
  disabled?: boolean;
};

export function UserRoleSelect({ userId, currentRole, disabled }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [value, setValue] = useState<Role>(currentRole);
  const [error, setError] = useState<string | null>(null);

  function onChange(next: Role) {
    if (next === value) return;
    const previous = value;
    setValue(next);
    setError(null);
    startTransition(async () => {
      const result = await updateUserRole(userId, next);
      if (!result.ok) {
        setError(result.message);
        setValue(previous);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <select
        disabled={disabled || pending}
        value={value}
        onChange={(e) => onChange(e.target.value as Role)}
        className="h-9 rounded-lg border border-black/10 bg-white px-2 text-sm font-semibold text-[var(--color-primary)] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {ROLES.map((r) => (
          <option key={r.value} value={r.value}>
            {r.label}
          </option>
        ))}
      </select>
      {error && <p className="text-xs text-rose-600">{error}</p>}
    </div>
  );
}
