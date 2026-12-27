"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getAroma } from "@/lib/aroma";
import { formatPrice } from "@/lib/format";
import { useCartCount, useCartStore, useCartSubtotal } from "@/lib/stores/cart-store";
import { useCartFlash } from "@/lib/stores/use-cart-flash";
import { useAnimatedDisclosure } from "@/hooks/use-animated-disclosure";

/** Shows what was just added, for a few seconds, under the header. */
export function CartToast() {
  const flash = useCartFlash();
  const pathname = usePathname();
  const panel = useAnimatedDisclosure(flash && pathname !== "/cos", 300);
  const item = useCartStore((s) => s.items.find((i) => i.key === s.lastAddedKey));
  const count = useCartCount();
  const subtotal = useCartSubtotal();

  return (
    // The live region has to be on the page before its content changes.
    <div
      role="status"
      className="pointer-events-none fixed inset-x-3 top-[calc(var(--header-h)+0.75rem)] z-40 sm:left-auto sm:right-4 sm:w-[23rem] lg:right-[max(1rem,calc(50vw-39rem))]"
    >
      {panel.shouldRender && item && (
        <div
          data-state={panel.state}
          className="motion-popover flex items-center gap-3 rounded-2xl bg-white p-2.5 text-[var(--color-primary)] shadow-2xl shadow-black/30 ring-1 ring-black/5"
        >
          <span
            className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl"
            style={{ backgroundColor: getAroma(item.name).tint }}
          >
            {item.imageUrl && (
              <Image
                src={item.imageUrl}
                alt=""
                fill
                sizes="64px"
                className="object-cover mix-blend-multiply"
              />
            )}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate font-bold">{item.name}</span>
            <span className="block truncate text-[13px] text-[var(--color-text-muted)]">
              {item.optionsLabel ?? "Adăugat în coș"}
            </span>
            <span className="block text-[13px]">
              {count === 1 ? "1 produs" : `${count} produse`} în coș, {formatPrice(subtotal)} lei
            </span>
          </span>
          <Link href="/cos" className="btn btn-primary min-h-11 shrink-0 px-4">
            Vezi coșul
          </Link>
        </div>
      )}
    </div>
  );
}
