import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { HelpCircle } from "lucide-react";

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between lg:mb-8">
      <div>
        <h1 className="font-display text-[2.75rem] uppercase leading-none lg:text-6xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-2 max-w-[60ch] text-[16px] text-[var(--color-text-muted)]">
            {description}
          </p>
        ) : null}
      </div>
      {action}
    </div>
  );
}

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`rounded-2xl bg-white p-5 sm:p-6 ${className}`}>{children}</div>
  );
}

export function FormSection({
  title,
  description,
  children,
  className = "",
  action,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
  action?: ReactNode;
}) {
  return (
    <section className={`rounded-2xl bg-white px-5 py-5 sm:px-6 sm:py-6 ${className}`}>
      <header className="mb-5 flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-[1.7rem] uppercase leading-none">{title}</h2>
          {description && (
            <p className="mt-1.5 text-[15px] text-[var(--color-text-muted)]">
              {description}
            </p>
          )}
        </div>
        {action}
      </header>
      <div className="space-y-5">{children}</div>
    </section>
  );
}

export function PrimaryLink({
  children,
  ...props
}: ComponentProps<typeof Link>) {
  return (
    <Link {...props} className="btn btn-primary">
      {children}
    </Link>
  );
}

export function GhostLink({
  children,
  ...props
}: ComponentProps<typeof Link>) {
  return (
    <Link {...props} className="btn btn-line">
      {children}
    </Link>
  );
}

export function FieldLabel({
  children,
  htmlFor,
  required = false,
  hint,
}: {
  children: ReactNode;
  htmlFor?: string;
  required?: boolean;
  hint?: string;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-1.5 flex items-center gap-1.5 text-[15px] font-semibold"
    >
      <span>
        {children}
        {required && <span className="ml-0.5 text-rose-500">*</span>}
      </span>
      {hint && <InfoTooltip text={hint} />}
    </label>
  );
}

export function InfoTooltip({ text }: { text: string }) {
  return (
    <span className="group relative inline-flex">
      <HelpCircle
        className="h-4 w-4 cursor-help text-[var(--color-text-soft)] transition group-hover:text-[var(--color-primary)]"
        strokeWidth={2}
      />
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-1.5 w-max max-w-[240px] -translate-x-1/2 rounded-lg bg-[var(--color-primary)] px-3 py-2 text-[14px] font-normal leading-snug text-white opacity-0 shadow-lg transition group-hover:opacity-100"
      >
        {text}
      </span>
    </span>
  );
}

export function Field({
  label,
  htmlFor,
  hint,
  helper,
  error,
  required = false,
  children,
  className = "",
}: {
  label?: ReactNode;
  htmlFor?: string;
  hint?: string;
  helper?: ReactNode;
  error?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      {label && (
        <FieldLabel htmlFor={htmlFor} required={required} hint={hint}>
          {label}
        </FieldLabel>
      )}
      {children}
      {helper && !error && (
        <p className="mt-1.5 text-[14px] text-[var(--color-text-muted)]">{helper}</p>
      )}
      {error && <p className="mt-1.5 text-[14px] font-semibold text-rose-700">{error}</p>}
    </div>
  );
}

export const inputClass = "admin-input";

export const textareaClass = inputClass;

export function Badge({
  children,
  tone = "default",
}: {
  children: ReactNode;
  tone?: "default" | "success" | "warning" | "danger" | "info";
}) {
  const map = {
    default: "bg-slate-200 text-slate-800",
    success: "bg-emerald-100 text-emerald-900",
    warning: "bg-amber-100 text-amber-900",
    danger: "bg-rose-100 text-rose-900",
    info: "bg-sky-100 text-sky-900",
  } as const;
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[13px] font-bold leading-none ${map[tone]}`}
    >
      {children}
    </span>
  );
}

export function StickyActionBar({ children }: { children: ReactNode }) {
  return (
    <div className="sticky bottom-20 z-20 flex flex-wrap items-center justify-end gap-2 rounded-2xl bg-white/95 p-3 shadow-[0_6px_24px_rgb(2_55_87/0.16)] lg:bottom-4">
      {children}
    </div>
  );
}

export function PrimaryButton({
  children,
  className = "",
  ...props
}: ComponentProps<"button">) {
  return (
    <button
      {...props}
      className={`btn btn-primary ${className}`}
    >
      {children}
    </button>
  );
}

export function DangerButton({
  children,
  className = "",
  ...props
}: ComponentProps<"button">) {
  return (
    <button
      {...props}
      className={`btn btn-line text-rose-700 ${className}`}
    >
      {children}
    </button>
  );
}
