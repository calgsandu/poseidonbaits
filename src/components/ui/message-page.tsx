import type { ReactNode } from "react";

/** A full page that only has one thing to say: not found, or something broke. */
export function MessagePage({
  title,
  children,
  action,
}: {
  title: string;
  children: ReactNode;
  action: ReactNode;
}) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center lg:py-32">
      <h1 className="page-title">{title}</h1>
      <div className="mt-4 text-[15px] sm:text-[17px] leading-relaxed text-[var(--color-primary)]/80">
        {children}
      </div>
      <div className="mt-8 flex flex-wrap justify-center gap-3">{action}</div>
    </div>
  );
}
