import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { HelpCircle } from "lucide-react";

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-3xl uppercase tracking-[0.05em] text-[var(--color-primary)]">
          {title}
        </h1>
        {description ? (
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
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
    <div
      className={`rounded-2xl border border-[var(--color-primary)]/10 bg-white p-5 shadow-[0_1px_2px_rgba(2,55,87,0.04),0_4px_12px_-4px_rgba(2,55,87,0.08)] sm:p-6 ${className}`}
    >
      {children}
    </div>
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
    <section
      className={`rounded-2xl border border-[var(--color-primary)]/10 bg-white shadow-[0_1px_2px_rgba(2,55,87,0.04),0_4px_12px_-4px_rgba(2,55,87,0.08)] ${className}`}
    >
      <header className="flex items-start justify-between gap-3 border-b border-[var(--color-primary)]/8 px-5 py-4 sm:px-6">
        <div>
          <h2 className="font-display text-base uppercase tracking-[0.12em] text-[var(--color-primary)]">
            {title}
          </h2>
          {description && (
            <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
              {description}
            </p>
          )}
        </div>
        {action}
      </header>
      <div className="space-y-5 px-5 py-5 sm:px-6">{children}</div>
    </section>
  );
}

export function PrimaryLink({
  children,
  ...props
}: ComponentProps<typeof Link>) {
  return (
    <Link
      {...props}
      className="motion-press inline-flex h-10 items-center gap-2 rounded-full bg-[var(--color-primary)] px-4 text-sm font-bold uppercase tracking-wider text-white hover:bg-[var(--color-primary-hover)]"
    >
      {children}
    </Link>
  );
}

export function GhostLink({
  children,
  ...props
}: ComponentProps<typeof Link>) {
  return (
    <Link
      {...props}
      className="motion-press inline-flex h-10 items-center gap-2 rounded-full border border-[var(--color-primary)]/20 bg-white px-4 text-sm font-semibold text-[var(--color-primary)] hover:bg-[var(--color-surface)]"
    >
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
      className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-primary-light)]"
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
        className="h-3.5 w-3.5 cursor-help text-[var(--color-text-soft)] transition group-hover:text-[var(--color-primary)]"
        strokeWidth={2}
      />
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-1.5 w-max max-w-[240px] -translate-x-1/2 rounded-lg bg-[var(--color-primary)] px-2.5 py-1.5 text-[11px] font-medium normal-case tracking-normal text-white opacity-0 shadow-lg transition group-hover:opacity-100"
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
        <p className="mt-1.5 text-xs text-[var(--color-text-muted)]">{helper}</p>
      )}
      {error && <p className="mt-1.5 text-xs text-rose-600">{error}</p>}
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
    default: "bg-[var(--color-surface)] text-[var(--color-primary)]",
    success: "bg-emerald-50 text-emerald-700",
    warning: "bg-amber-50 text-amber-700",
    danger: "bg-rose-50 text-rose-700",
    info: "bg-sky-50 text-sky-700",
  } as const;
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider ${map[tone]}`}
    >
      {children}
    </span>
  );
}

export function StickyActionBar({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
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
      className={`motion-press inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[var(--color-primary)] px-5 text-sm font-bold uppercase tracking-wider text-white hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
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
      className={`motion-press inline-flex h-11 items-center justify-center gap-2 rounded-full border border-rose-200 bg-white px-5 text-sm font-semibold text-rose-600 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
    >
      {children}
    </button>
  );
}
