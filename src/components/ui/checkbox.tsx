"use client";

import { forwardRef, useEffect, useRef } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";
import { Check, Minus } from "lucide-react";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "size"> & {
  label?: ReactNode;
  description?: ReactNode;
  indeterminate?: boolean;
  size?: "sm" | "md";
};

export const Checkbox = forwardRef<HTMLInputElement, Props>(function Checkbox(
  {
    label,
    description,
    indeterminate = false,
    size = "md",
    className = "",
    id,
    disabled,
    checked,
    ...rest
  },
  ref,
) {
  const internalRef = useRef<HTMLInputElement>(null);
  const inputRef = (ref as React.RefObject<HTMLInputElement>) ?? internalRef;

  useEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = indeterminate;
  }, [indeterminate, inputRef]);

  const px = size === "sm" ? 18 : 20;
  const iconSize = size === "sm" ? 12 : 14;
  const isOn = Boolean(checked) || indeterminate;

  const boxStyle: React.CSSProperties = {
    display: "inline-flex",
    flexShrink: 0,
    width: px,
    height: px,
    borderRadius: 5,
    border: "2px solid var(--color-primary-light)",
    background: isOn ? "var(--color-primary)" : "#ffffff",
    color: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
    transition: "background 120ms, border-color 120ms, box-shadow 120ms",
    boxShadow: isOn ? "0 1px 2px rgba(2,55,87,0.25)" : "none",
  };

  const box = (
    <span style={boxStyle}>
      {indeterminate ? (
        <Minus size={iconSize} strokeWidth={3.5} />
      ) : isOn ? (
        <Check size={iconSize} strokeWidth={3.5} />
      ) : null}
    </span>
  );

  const hiddenInput = (
    <input
      ref={inputRef}
      id={id}
      type="checkbox"
      checked={checked ?? false}
      disabled={disabled}
      className="sr-only"
      {...rest}
    />
  );

  if (!label && !description) {
    return (
      <label
        className={`relative inline-flex cursor-pointer ${disabled ? "cursor-not-allowed opacity-60" : ""} ${className}`}
      >
        {box}
        {hiddenInput}
      </label>
    );
  }

  return (
    <label
      htmlFor={id}
      className={`relative inline-flex cursor-pointer items-start gap-2.5 text-[16px] text-[var(--color-primary)] ${disabled ? "cursor-not-allowed opacity-60" : ""} ${className}`}
    >
      {box}
      {hiddenInput}
      <span className="min-w-0">
        {label && <span className="block font-semibold leading-tight">{label}</span>}
        {description && (
          <span className="mt-0.5 block text-[14px] leading-snug text-[var(--color-text-muted)]">
            {description}
          </span>
        )}
      </span>
    </label>
  );
});
