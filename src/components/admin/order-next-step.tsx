"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { updateOrderStatus } from "@/actions/admin-orders";
import { NEXT_STEP, type OrderStatus } from "@/lib/order-status";

/** One press moves the order to its next step. */
export function OrderNextStep({
  orderId,
  status,
  className = "btn btn-line",
}: {
  orderId: string;
  status: OrderStatus;
  className?: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const next = NEXT_STEP[status];
  if (!next) return null;

  function advance(to: OrderStatus) {
    setError(null);
    startTransition(async () => {
      const result = await updateOrderStatus({ orderId, status: to, from: status }).catch(
        () => ({ ok: false, message: "Nu s-a salvat. Verifică internetul și încearcă din nou." }),
      );
      if (!result.ok) setError(result.message);
      else router.refresh();
    });
  }

  return (
    <div>
      <button
        type="button"
        disabled={pending}
        onClick={() => advance(next.to)}
        className={className}
      >
        {pending ? "Se salvează..." : next.action}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-[14px] font-semibold text-rose-700">
          {error}
        </p>
      )}
    </div>
  );
}
