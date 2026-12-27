"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Select } from "@/components/ui/select";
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
  canAssignSuperAdmin?: boolean;
  disabled?: boolean;
};

export function UserRoleSelect({
  userId,
  currentRole,
  canAssignSuperAdmin = false,
  disabled,
}: Props) {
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

  const options = ROLES.filter(
    (r) =>
      r.value !== "super_admin" ||
      canAssignSuperAdmin ||
      value === "super_admin",
  );

  return (
    <div className="flex flex-col items-end gap-1">
      <Select
        className="w-40"
        disabled={disabled || pending}
        value={value}
        onChange={(e) => onChange(e.target.value as Role)}
      >
        {options.map((r) => (
          <option key={r.value} value={r.value}>
            {r.label}
          </option>
        ))}
      </Select>
      {error && <p className="text-[14px] text-rose-600">{error}</p>}
    </div>
  );
}
