"use client";

import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ADMIN_SECTIONS } from "@/components/admin/sections";

/** The way back from a form or an order to its list. */
export function AdminBackLink() {
  const [, section, item] = usePathname().split("/").filter(Boolean);
  const parent = ADMIN_SECTIONS.find((s) => s.href === `/admin/${section}`);
  if (!item || !parent) return null;

  return (
    <Link
      href={parent.href}
      className="-ml-1.5 mb-3 inline-flex min-h-11 items-center gap-1 pr-3 text-[15px] font-semibold hover:underline"
    >
      <ChevronLeft aria-hidden className="h-5 w-5" />
      {parent.label}
    </Link>
  );
}
