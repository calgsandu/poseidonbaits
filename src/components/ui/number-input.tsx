"use client";

import { forwardRef, useState } from "react";
import type { InputHTMLAttributes } from "react";
import { ChevronUp, ChevronDown } from "lucide-react";

type Props = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "onChange" | "value"
> & {
  value: number | string;
  onValueChange: (next: number) => void;
  onChange?: InputHTMLAttributes<HTMLInputElement>["onChange"];
  step?: number;
  min?: number;
  max?: number;
};

export const NumberInput = forwardRef<HTMLInputElement, Props>(function NumberInput(
  {
    value,
    onValueChange,
    onChange,
    onFocus,
    onBlur,
    step = 1,
    min,
    max,
    disabled,
    className = "",
    ...rest
  },
  ref,
) {
  // The text while typing. Callers store a number, so an emptied field would
  // jump straight back to 0 and that 0 could never be deleted.
  const [draft, setDraft] = useState<string | null>(null);

  function clamp(n: number) {
    let next = n;
    if (typeof min === "number" && next < min) next = min;
    if (typeof max === "number" && next > max) next = max;
    return next;
  }

  function bump(direction: 1 | -1) {
    if (disabled) return;
    const current = Number(value);
    const base = Number.isFinite(current) ? current : 0;
    const next = clamp(Number((base + direction * step).toFixed(10)));
    setDraft(null);
    onValueChange(next);
  }

  return (
    <div
      className={`admin-input-wrapper ${disabled ? "opacity-60" : ""} ${className}`}
    >
      <input
        ref={ref}
        type="number"
        inputMode="decimal"
        step={step}
        min={min}
        max={max}
        value={draft ?? value}
        disabled={disabled}
        placeholder="0"
        onFocus={(e) => {
          if (Number(value) === 0) setDraft("");
          onFocus?.(e);
        }}
        onChange={(e) => {
          setDraft(e.target.value);
          onChange?.(e);
        }}
        onBlur={(e) => {
          setDraft(null);
          onBlur?.(e);
        }}
        className="w-full bg-transparent px-3.5 text-sm font-medium text-[var(--color-primary)] outline-none [appearance:textfield] placeholder:font-normal placeholder:text-[var(--color-text-soft)] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        {...rest}
      />
      <div className="flex flex-col border-l border-[var(--color-primary)]/15">
        <button
          type="button"
          tabIndex={-1}
          disabled={disabled}
          onClick={() => bump(1)}
          aria-label="Mărește"
          className="motion-press flex h-1/2 w-7 items-center justify-center text-[var(--color-primary)] hover:bg-[var(--color-surface)] disabled:cursor-not-allowed"
        >
          <ChevronUp className="h-3.5 w-3.5" strokeWidth={2.5} />
        </button>
        <button
          type="button"
          tabIndex={-1}
          disabled={disabled}
          onClick={() => bump(-1)}
          aria-label="Micșorează"
          className="motion-press flex h-1/2 w-7 items-center justify-center border-t border-[var(--color-primary)]/15 text-[var(--color-primary)] hover:bg-[var(--color-surface)] disabled:cursor-not-allowed"
        >
          <ChevronDown className="h-3.5 w-3.5" strokeWidth={2.5} />
        </button>
      </div>
    </div>
  );
});
