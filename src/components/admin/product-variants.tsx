"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { Trash2 } from "lucide-react";
import { Card, FieldLabel, inputClass } from "@/components/admin/ui";
import {
  createVariant,
  deleteVariant,
  updateVariantBasics,
} from "@/actions/products";

type OptionValue = { id: number; value: string };
type OptionType = {
  id: number;
  name: string;
  values: OptionValue[];
};

export type ExistingVariant = {
  id: string;
  sku: string | null;
  price: string;
  stock: number;
  isActive: boolean;
  options: { optionTypeId: number; optionValueId: number; label: string }[];
};

type Props = {
  productId: string;
  basePrice: string;
  optionTypes: OptionType[];
  variants: ExistingVariant[];
};

export function ProductVariants({
  productId,
  basePrice,
  optionTypes,
  variants,
}: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const [selection, setSelection] = useState<Record<number, number | "">>({});
  const [price, setPrice] = useState<number>(Number(basePrice) || 0);
  const [stock, setStock] = useState<number>(0);
  const [sku, setSku] = useState("");

  const canAdd = useMemo(() => {
    if (optionTypes.length === 0) return false;
    return optionTypes.every((t) => selection[t.id]);
  }, [optionTypes, selection]);

  function onAdd() {
    if (optionTypes.length > 0 && !canAdd) {
      alert("Alege o valoare pentru fiecare tip de opțiune.");
      return;
    }
    const optionValueIds = optionTypes
      .map((t) => selection[t.id])
      .filter((v): v is number => typeof v === "number");

    startTransition(async () => {
      const result = await createVariant({
        productId,
        sku,
        price,
        compareAtPrice: "",
        stock,
        isActive: true,
        sortOrder: 0,
        optionValueIds,
      });
      if (!result.ok) {
        alert(result.message);
        return;
      }
      setSelection({});
      setSku("");
      setPrice(Number(basePrice) || 0);
      setStock(0);
      router.refresh();
    });
  }

  function onSaveVariant(v: ExistingVariant, next: Partial<ExistingVariant>) {
    startTransition(async () => {
      const result = await updateVariantBasics(
        v.id,
        Number(next.price ?? v.price),
        Number(next.stock ?? v.stock),
        next.isActive ?? v.isActive,
        next.sku ?? v.sku,
      );
      if (!result.ok) alert(result.message);
      else router.refresh();
    });
  }

  function onDelete(variantId: string) {
    if (!confirm("Ștergi această variantă?")) return;
    startTransition(async () => {
      const result = await deleteVariant(variantId, productId);
      if (!result.ok) alert(result.message);
      else router.refresh();
    });
  }

  return (
    <Card>
      <h2 className="font-display text-xl uppercase tracking-[0.05em]">
        Variante
      </h2>
      <p className="mt-1 text-sm text-[var(--color-text-muted)]">
        {optionTypes.length === 0
          ? "Această categorie nu are tipuri de opțiuni asociate — adaugă din secțiunea Variante."
          : "Alege câte o valoare pentru fiecare tip și adaugă variante."}
      </p>

      {optionTypes.length > 0 && (
        <div className="mt-4 grid gap-4 rounded-xl border border-black/5 bg-[var(--color-surface)]/60 p-4 sm:grid-cols-2 lg:grid-cols-3">
          {optionTypes.map((t) => (
            <div key={t.id}>
              <FieldLabel>{t.name}</FieldLabel>
              <select
                className={inputClass}
                value={selection[t.id] ?? ""}
                onChange={(e) =>
                  setSelection((s) => ({
                    ...s,
                    [t.id]: e.target.value === "" ? "" : Number(e.target.value),
                  }))
                }
              >
                <option value="">— alege —</option>
                {t.values.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.value}
                  </option>
                ))}
              </select>
            </div>
          ))}
          <div>
            <FieldLabel>Preț</FieldLabel>
            <input
              type="number"
              step="0.01"
              className={inputClass}
              value={price}
              onChange={(e) => setPrice(Number(e.target.value))}
            />
          </div>
          <div>
            <FieldLabel>Stoc</FieldLabel>
            <input
              type="number"
              className={inputClass}
              value={stock}
              onChange={(e) => setStock(Number(e.target.value))}
            />
          </div>
          <div>
            <FieldLabel>SKU</FieldLabel>
            <input
              className={inputClass}
              value={sku}
              onChange={(e) => setSku(e.target.value)}
            />
          </div>
          <div className="flex items-end">
            <button
              type="button"
              onClick={onAdd}
              disabled={pending}
              className="h-11 w-full rounded-full bg-[var(--color-primary)] text-sm font-bold uppercase tracking-wider text-white disabled:opacity-60"
            >
              Adaugă variantă
            </button>
          </div>
        </div>
      )}

      <div className="mt-6 overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="text-left text-xs uppercase tracking-[0.18em] text-[var(--color-text-muted)]">
              <th className="py-2 pr-3 font-semibold">Opțiuni</th>
              <th className="py-2 pr-3 font-semibold">SKU</th>
              <th className="py-2 pr-3 font-semibold">Preț</th>
              <th className="py-2 pr-3 font-semibold">Stoc</th>
              <th className="py-2 pr-3 font-semibold">Activ</th>
              <th className="py-2" />
            </tr>
          </thead>
          <tbody className="divide-y divide-black/5">
            {variants.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="py-6 text-center text-sm text-[var(--color-text-muted)]"
                >
                  Nicio variantă încă.
                </td>
              </tr>
            )}
            {variants.map((v) => (
              <VariantRow
                key={v.id}
                v={v}
                pending={pending}
                onSave={(next) => onSaveVariant(v, next)}
                onDelete={() => onDelete(v.id)}
              />
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function VariantRow({
  v,
  pending,
  onSave,
  onDelete,
}: {
  v: ExistingVariant;
  pending: boolean;
  onSave: (next: Partial<ExistingVariant>) => void;
  onDelete: () => void;
}) {
  const [price, setPrice] = useState(v.price);
  const [stock, setStock] = useState(v.stock);
  const [isActive, setIsActive] = useState(v.isActive);
  const [sku, setSku] = useState(v.sku ?? "");

  const dirty =
    price !== v.price ||
    stock !== v.stock ||
    isActive !== v.isActive ||
    sku !== (v.sku ?? "");

  return (
    <tr>
      <td className="py-2 pr-3">
        <div className="flex flex-wrap gap-1">
          {v.options.length === 0 ? (
            <span className="text-xs text-[var(--color-text-muted)]">
              fără opțiuni
            </span>
          ) : (
            v.options.map((o) => (
              <span
                key={`${o.optionTypeId}-${o.optionValueId}`}
                className="rounded-full bg-[var(--color-surface)] px-2 py-0.5 text-xs font-semibold"
              >
                {o.label}
              </span>
            ))
          )}
        </div>
      </td>
      <td className="py-2 pr-3">
        <input
          className={`${inputClass} h-9 py-1`}
          value={sku}
          onChange={(e) => setSku(e.target.value)}
        />
      </td>
      <td className="py-2 pr-3">
        <input
          type="number"
          step="0.01"
          className={`${inputClass} h-9 w-28 py-1`}
          value={price}
          onChange={(e) => setPrice(e.target.value)}
        />
      </td>
      <td className="py-2 pr-3">
        <input
          type="number"
          className={`${inputClass} h-9 w-20 py-1`}
          value={stock}
          onChange={(e) => setStock(Number(e.target.value))}
        />
      </td>
      <td className="py-2 pr-3">
        <input
          type="checkbox"
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
        />
      </td>
      <td className="py-2 text-right">
        <div className="flex items-center justify-end gap-2">
          {dirty && (
            <button
              type="button"
              disabled={pending}
              onClick={() =>
                onSave({ price, stock, isActive, sku: sku || null })
              }
              className="h-8 rounded-full bg-[var(--color-primary)] px-3 text-xs font-bold uppercase text-white disabled:opacity-60"
            >
              Salvează
            </button>
          )}
          <button
            type="button"
            onClick={onDelete}
            className="text-rose-600 hover:text-rose-700"
            aria-label="Șterge"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </td>
    </tr>
  );
}
