"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { Trash2 } from "lucide-react";
import { Field, FormSection, inputClass } from "@/components/admin/ui";
import { Checkbox } from "@/components/ui/checkbox";
import { NumberInput } from "@/components/ui/number-input";
import { Select } from "@/components/ui/select";
import { getUnitPrice } from "@/lib/cart";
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
    <FormSection
      title="Variante"
      description={
        optionTypes.length === 0
          ? "Categoria produsului nu are nimic de ales. Se adaugă din meniul Variante."
          : "Fiecare variantă are prețul și stocul ei și se salvează separat."
      }
    >
      {optionTypes.length > 0 && (
        <div className="grid gap-4 rounded-xl bg-[var(--color-surface)] p-4 sm:grid-cols-2 lg:grid-cols-3">
          {optionTypes.map((t) => (
            <Field key={t.id} label={t.name}>
              <Select
                value={selection[t.id] ?? ""}
                onChange={(e) =>
                  setSelection((s) => ({
                    ...s,
                    [t.id]: e.target.value === "" ? "" : Number(e.target.value),
                  }))
                }
              >
                <option value="">Alege</option>
                {t.values.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.value}
                  </option>
                ))}
              </Select>
            </Field>
          ))}
          <Field label="Preț">
            <NumberInput
              step={0.01}
              min={0}
              value={price}
              onValueChange={setPrice}
              onChange={(e) => setPrice(Number(e.target.value))}
            />
          </Field>
          <Field label="Stoc">
            <NumberInput
              min={0}
              value={stock}
              onValueChange={setStock}
              onChange={(e) => setStock(Number(e.target.value))}
            />
          </Field>
          <Field label="Cod intern">
            <input
              className={inputClass}
              value={sku}
              onChange={(e) => setSku(e.target.value)}
            />
          </Field>
          <div className="flex items-end">
            <button
              type="button"
              onClick={onAdd}
              disabled={pending}
              className="btn btn-primary w-full"
            >
              Adaugă variantă
            </button>
          </div>
        </div>
      )}

      {variants.length === 0 ? (
        <p className="py-4 text-[16px] text-[var(--color-text-muted)]">
          Nicio variantă. Clientul cumpără produsul la prețul de bază.
        </p>
      ) : (
        <ul>
          {variants.map((v) => (
            <VariantRow
              key={v.id}
              v={v}
              basePrice={basePrice}
              pending={pending}
              onSave={(next) => onSaveVariant(v, next)}
              onDelete={() => onDelete(v.id)}
            />
          ))}
        </ul>
      )}
    </FormSection>
  );
}

function VariantRow({
  v,
  basePrice,
  pending,
  onSave,
  onDelete,
}: {
  v: ExistingVariant;
  basePrice: string;
  pending: boolean;
  onSave: (next: Partial<ExistingVariant>) => void;
  onDelete: () => void;
}) {
  // What the customer pays: a variant saved with 0 is sold at the base price.
  const savedPrice = getUnitPrice(Number(basePrice), Number(v.price));
  const [price, setPrice] = useState(String(savedPrice));
  const [stock, setStock] = useState(v.stock);
  const [isActive, setIsActive] = useState(v.isActive);
  const [sku, setSku] = useState(v.sku ?? "");

  const dirty =
    Number(price) !== savedPrice ||
    stock !== v.stock ||
    isActive !== v.isActive ||
    sku !== (v.sku ?? "");

  return (
    <li className="grid grid-cols-2 items-end gap-x-3 gap-y-3 border-t border-[var(--color-line)] py-4 first:border-t-0 md:grid-cols-[minmax(0,1.5fr)_7.5rem_7rem_minmax(0,1fr)_auto]">
      <p className="col-span-2 self-center text-[16px] font-bold leading-snug md:col-span-1">
        {v.options.map((o) => o.label).join(", ") || "Fără opțiuni"}
      </p>
      <Field label="Preț">
        <NumberInput
          step={0.01}
          min={0}
          value={price}
          onValueChange={(n) => setPrice(String(n))}
          onChange={(e) => setPrice(e.target.value)}
        />
      </Field>
      <Field label="Stoc">
        <NumberInput
          min={0}
          value={stock}
          onValueChange={setStock}
          onChange={(e) => setStock(Number(e.target.value))}
        />
      </Field>
      <Field label="Cod intern" className="col-span-2 md:col-span-1">
        <input
          className={inputClass}
          value={sku}
          onChange={(e) => setSku(e.target.value)}
        />
      </Field>
      <div className="col-span-2 flex min-h-[47px] items-center gap-3 md:col-span-1">
        <Checkbox
          label="Pe site"
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
        />
        <button
          type="button"
          onClick={onDelete}
          className="ml-auto flex h-11 w-11 items-center justify-center rounded-full text-rose-700 hover:bg-rose-50"
          aria-label={`Șterge varianta ${v.options.map((o) => o.label).join(", ")}`}
        >
          <Trash2 className="h-5 w-5" />
        </button>
      </div>
      {dirty && (
        <button
          type="button"
          disabled={pending}
          onClick={() => onSave({ price, stock, isActive, sku: sku || null })}
          className="btn btn-primary col-span-2 md:col-span-5 md:justify-self-end"
        >
          Salvează varianta
        </button>
      )}
    </li>
  );
}
