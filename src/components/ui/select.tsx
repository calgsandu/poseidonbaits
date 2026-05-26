"use client";

import { forwardRef } from "react";
import type { SelectHTMLAttributes } from "react";
import { ChevronDown } from "lucide-react";

type Props = SelectHTMLAttributes<HTMLSelectElement>;

export const Select = forwardRef<HTMLSelectElement, Props>(function Select(
  { className = "", disabled, children, ...rest },
  ref,
) {
  return (
    <div
      className={`admin-input-wrapper ${disabled ? "opacity-60" : ""} ${className}`}
    >
      <select
        ref={ref}
        disabled={disabled}
        className="w-full appearance-none bg-transparent pl-3.5 pr-9 text-sm font-medium text-[var(--color-primary)] outline-none disabled:cursor-not-allowed"
        {...rest}
      >
        {children}
      </select>
      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-primary)]">
        <ChevronDown className="h-4 w-4" strokeWidth={2.5} />
      </span>
    </div>
  );
});
