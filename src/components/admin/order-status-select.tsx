"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { inputClass } from "@/components/admin/ui";
import { updateOrderStatus } from "@/actions/admin-orders";

const STATUSES = [
  { value: "pending", label: "În așteptare" },
  { value: "confirmed", label: "Confirmată" },
  { value: "processing", label: "În procesare" },
  { value: "shipped", label: "Expediată" },
  { value: "delivered", label: "Livrată" },
  { value: "cancelled", label: "Anulată" },
  { value: "refunded", label: "Rambursată" },
] as const;

type StatusValue = (typeof STATUSES)[number]["value"];

type Props = {
  orderId: string;
  currentStatus: StatusValue;
  initialAdminNotes: string;
};

export function OrderStatusSelect({
  orderId,
  currentStatus,
  initialAdminNotes,
}: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [status, setStatus] = useState<StatusValue>(currentStatus);
  const [note, setNote] = useState("");
  const [adminNotes, setAdminNotes] = useState(initialAdminNotes);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    setError(null);
    startTransition(async () => {
      const result = await updateOrderStatus({
        orderId,
        status,
        note,
        adminNotes,
      });
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setMessage(result.message);
      setNote("");
      router.refresh();
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-primary-light)]">
          Status comandă
        </label>
        <select
          className={inputClass}
          value={status}
          onChange={(e) => setStatus(e.target.value as StatusValue)}
        >
          {STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-primary-light)]">
          Notă pentru istoric (opțional)
        </label>
        <textarea
          rows={2}
          className={inputClass}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Ex: Expediat prin Posta Moldovei AWB 12345..."
        />
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-primary-light)]">
          Note interne admin
        </label>
        <textarea
          rows={3}
          className={inputClass}
          value={adminNotes}
          onChange={(e) => setAdminNotes(e.target.value)}
        />
      </div>

      {error && (
        <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">
          {error}
        </p>
      )}
      {message && (
        <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
          {message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-11 w-full items-center justify-center rounded-full bg-[var(--color-primary)] text-sm font-bold uppercase tracking-wider text-white transition hover:bg-[var(--color-primary-hover)] disabled:opacity-60"
      >
        {pending ? "Se salvează..." : "Actualizează comanda"}
      </button>
    </form>
  );
}
