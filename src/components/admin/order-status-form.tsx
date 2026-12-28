"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { updateOrderStatus } from "@/actions/admin-orders";
import { Notice, type NoticeState } from "@/components/ui/notice";
import { TextField } from "@/components/ui/text-field";
import { ORDER_STATUS, type OrderStatus } from "@/lib/order-status";

type Props = {
  orderId: string;
  currentStatus: OrderStatus;
  initialAdminNotes: string;
};

/** Any status, going back included, plus the notes. The usual way is OrderNextStep. */
export function OrderStatusForm({ orderId, currentStatus, initialAdminNotes }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [status, setStatus] = useState(currentStatus);
  const [note, setNote] = useState("");
  const [adminNotes, setAdminNotes] = useState(initialAdminNotes);
  const [message, setMessage] = useState<NoticeState>(null);
  // Follows the saved order without a remount, which would drop the message.
  const [saved, setSaved] = useState({ status: currentStatus, notes: initialAdminNotes });
  if (saved.status !== currentStatus || saved.notes !== initialAdminNotes) {
    setSaved({ status: currentStatus, notes: initialAdminNotes });
    if (saved.status !== currentStatus) setStatus(currentStatus);
    if (saved.notes !== initialAdminNotes) setAdminNotes(initialAdminNotes);
  }
  const closes = status !== currentStatus && (status === "cancelled" || status === "refunded");

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    startTransition(async () => {
      const result = await updateOrderStatus({
        orderId,
        status,
        from: currentStatus,
        note,
        adminNotes,
      });
      setMessage({ kind: result.ok ? "success" : "error", text: result.message });
      if (result.ok) {
        setNote("");
        router.refresh();
      }
    });
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5">
      <label className="block">
        <span className="mb-1.5 block text-[15px] font-semibold">Starea comenzii</span>
        <select
          className="field"
          value={status}
          onChange={(e) => setStatus(e.target.value as OrderStatus)}
        >
          {Object.entries(ORDER_STATUS).map(([value, { label }]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        {closes && (
          <span className="mt-1.5 block text-[15px]">
            Produsele se întorc în stoc.
          </span>
        )}
      </label>
      <TextField
        label="Ce s-a întâmplat"
        hint="Rămâne în istoricul comenzii, de exemplu numărul coletului."
        value={note}
        onChange={(e) => setNote(e.target.value)}
        maxLength={1000}
      />
      <TextField
        label="Notițe doar pentru voi"
        multiline
        value={adminNotes}
        onChange={(e) => setAdminNotes(e.target.value)}
        maxLength={2000}
      />
      {message && <Notice kind={message.kind}>{message.text}</Notice>}
      <button type="submit" disabled={pending} className="btn btn-primary justify-self-start">
        {pending ? "Se salvează..." : "Salvează"}
      </button>
    </form>
  );
}
