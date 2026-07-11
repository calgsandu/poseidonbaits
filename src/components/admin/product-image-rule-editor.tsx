"use client";

import { Loader2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Select } from "@/components/ui/select";

export type ProductImageOptionValue = {
  optionTypeId: number;
  optionValueId: number;
};

export type ProductImageOptionType = {
  id: number;
  name: string;
  values: { id: number; value: string }[];
};

type Props = {
  productId: string;
  imageId: string;
  optionValues: ProductImageOptionValue[];
  optionTypes: ProductImageOptionType[];
  disabled: boolean;
  onSaved: (optionValues: ProductImageOptionValue[]) => void;
};

function makeSelection(optionValues: ProductImageOptionValue[]) {
  return Object.fromEntries(
    optionValues.map((row) => [row.optionTypeId, row.optionValueId]),
  ) as Record<number, number | "">;
}

export function ProductImageRuleEditor({
  productId,
  imageId,
  optionValues,
  optionTypes,
  disabled,
  onSaved,
}: Props) {
  const [enabled, setEnabled] = useState(optionValues.length > 0);
  const [selection, setSelection] = useState<Record<number, number | "">>(
    makeSelection(optionValues),
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setEnabled(optionValues.length > 0);
    setSelection(makeSelection(optionValues));
  }, [optionValues]);

  const summary = useMemo(
    () =>
      optionValues
        .map((row) => {
          const type = optionTypes.find((item) => item.id === row.optionTypeId);
          const value = type?.values.find(
            (item) => item.id === row.optionValueId,
          );
          return type && value ? `${type.name}: ${value.value}` : null;
        })
        .filter((label): label is string => Boolean(label))
        .join(" · "),
    [optionTypes, optionValues],
  );

  async function saveRule() {
    const nextValues = enabled
      ? optionTypes.flatMap((type) => {
          const optionValueId = selection[type.id];
          return typeof optionValueId === "number"
            ? [{ optionTypeId: type.id, optionValueId }]
            : [];
        })
      : [];

    if (enabled && nextValues.length === 0) {
      setError("Alege cel puțin o valoare sau dezactivează asocierea.");
      return;
    }

    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const response = await fetch(
        `/api/admin/products/${productId}/images/${imageId}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ optionValues: nextValues }),
        },
      );
      const payload = (await response.json().catch(() => null)) as {
        optionValues?: ProductImageOptionValue[];
        message?: string;
      } | null;
      if (!response.ok || !payload?.optionValues) {
        throw new Error(payload?.message ?? "Asocierea nu a putut fi salvată.");
      }
      onSaved(payload.optionValues);
      setSaved(true);
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Asocierea nu a putut fi salvată.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <details className="border-t border-black/8 px-3 py-2">
      <summary className="cursor-pointer text-[11px] font-bold uppercase tracking-wider text-[var(--color-primary)]">
        {summary
          ? `Automat: ${summary}`
          : "Schimbare automată după selecție"}
      </summary>
      <div className="mt-3 space-y-3">
        {optionTypes.length === 0 ? (
          <p className="text-xs text-[var(--color-text-muted)]">
            Produsul nu are opțiuni disponibile în categoria selectată.
          </p>
        ) : (
          <>
            <Checkbox
              id={`image-rule-${imageId}`}
              checked={enabled}
              disabled={disabled || saving}
              onChange={(event) => {
                setEnabled(event.target.checked);
                setError(null);
                setSaved(false);
              }}
              label="Activează schimbarea automată"
              description="Imaginea devine activă atunci când selecția corespunde regulii."
              size="sm"
            />

            {enabled && (
              <div className="grid gap-2">
                {optionTypes.map((type) => (
                  <label key={type.id} className="grid gap-1 text-xs">
                    <span className="font-semibold text-[var(--color-primary)]">
                      {type.name}
                    </span>
                    <Select
                      value={selection[type.id] ?? ""}
                      disabled={disabled || saving}
                      onChange={(event) =>
                        setSelection((current) => ({
                          ...current,
                          [type.id]: event.target.value
                            ? Number(event.target.value)
                            : "",
                        }))
                      }
                    >
                      <option value="">— orice valoare —</option>
                      {type.values.map((value) => (
                        <option key={value.id} value={value.id}>
                          {value.value}
                        </option>
                      ))}
                    </Select>
                  </label>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={saveRule}
              disabled={disabled || saving}
              className="motion-press inline-flex items-center gap-2 rounded-full bg-[var(--color-primary)] px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Salvează asocierea
            </button>
          </>
        )}

        {error && <p className="text-xs font-medium text-rose-700">{error}</p>}
        {saved && !error && (
          <p className="text-xs font-medium text-emerald-700">
            Asocierea a fost salvată.
          </p>
        )}
      </div>
    </details>
  );
}
