import Link from "next/link";
import type { ReactNode } from "react";

export type Crumb = { label: string; href?: string };

export function Breadcrumbs({
  items,
  className = "",
}: {
  items: Crumb[];
  className?: string;
}) {
  return (
    <nav aria-label="Ești aici" className={`text-sm ${className}`}>
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {[{ label: "Acasă", href: "/" }, ...items].map((item, i) => (
          <li key={i} className="flex min-w-0 items-center gap-2">
            {i > 0 && (
              <span aria-hidden className="opacity-50">
                /
              </span>
            )}
            {item.href ? (
              <Link
                href={item.href}
                className="py-1 underline-offset-4 opacity-80 hover:underline hover:opacity-100"
              >
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="line-clamp-1">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Breadcrumbs, title and an optional line under it: the top of every plain page. */
export function PageHeader({
  crumbs,
  title,
  children,
}: {
  crumbs: Crumb[];
  title: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="pb-7 pt-6 lg:pb-9 lg:pt-10">
      <Breadcrumbs items={crumbs} className="mb-3 text-[var(--color-text-muted)] lg:pr-40" />
      <h1 className="page-title [overflow-wrap:anywhere]">{title}</h1>
      {children && (
        <div className="mt-3 max-w-2xl text-[17px] leading-relaxed text-[var(--color-primary)]/85">
          {children}
        </div>
      )}
    </header>
  );
}

/** What an empty list says, and the way out of it. */
export function EmptyState({
  title,
  children,
  action,
}: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-2xl bg-[var(--color-surface)] px-5 py-14 text-center">
      <p className="section-title">{title}</p>
      {children && (
        <div className="mx-auto mt-3 max-w-md text-[16px] leading-relaxed text-[var(--color-primary)]/80">
          {children}
        </div>
      )}
      {action && <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  );
}
