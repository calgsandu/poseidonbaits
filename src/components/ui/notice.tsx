import type { ReactNode } from "react";

const TONE = {
  success: "bg-emerald-100 text-emerald-950",
  warning: "bg-amber-100 text-amber-950",
  error: "bg-rose-100 text-rose-950",
};

export type NoticeState = { kind: keyof typeof TONE; text: string } | null;

/** What just happened to the form. Read out loud by screen readers. */
export function Notice({
  kind,
  children,
  className = "",
}: {
  kind: keyof typeof TONE;
  children: ReactNode;
  className?: string;
}) {
  return (
    <p
      role={kind === "error" ? "alert" : "status"}
      className={`rounded-xl px-4 py-3 text-[15px] font-semibold leading-snug ${TONE[kind]} ${className}`}
    >
      {children}
    </p>
  );
}
