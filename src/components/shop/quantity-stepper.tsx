"use client";

import { Minus, Plus } from "lucide-react";

export function QuantityStepper({
  value,
  max,
  onChange,
  label = "Cantitate",
  className = "h-12 sm:h-14",
}: {
  value: number;
  max: number;
  onChange: (value: number) => void;
  label?: string;
  className?: string;
}) {
  const button =
    "flex h-full w-11 items-center justify-center disabled:opacity-35";
  return (
    <div
      role="group"
      aria-label={label}
      className={`inline-flex shrink-0 items-center rounded-full border-[1.5px] border-[#a9bfd0] ${className}`}
    >
      <button
        type="button"
        aria-label="Scade cantitatea"
        disabled={value <= 1}
        onClick={() => onChange(value - 1)}
        className={button}
      >
        <Minus className="h-[18px] w-[18px]" />
      </button>
      <span aria-live="polite" className="min-w-8 text-center text-lg font-bold tabular-nums">
        {value}
      </span>
      <button
        type="button"
        aria-label="Crește cantitatea"
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
        className={button}
      >
        <Plus className="h-[18px] w-[18px]" />
      </button>
    </div>
  );
}
