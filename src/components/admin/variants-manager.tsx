"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import slugify from "slugify";
import { Plus, Trash2, X } from "lucide-react";
import {
  createOptionType,
  createOptionValue,
  deleteOptionType,
  deleteOptionValue,
  setCategoryOptionTypes,
} from "@/actions/variants";
import { FormSection, inputClass } from "@/components/admin/ui";

export type OptionType = {
  id: number;
  name: string;
  slug: string;
  values: { id: number; value: string; sortOrder: number }[];
};

export type CategoryOption = {
  id: number;
  name: string;
  optionTypeIds: number[];
};

type Props = {
  optionTypes: OptionType[];
  categories: CategoryOption[];
};

export function VariantsManager({ optionTypes, categories }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const [newTypeName, setNewTypeName] = useState("");
  const [newValueByType, setNewValueByType] = useState<Record<number, string>>({});
  const [assocByCategory, setAssocByCategory] = useState<Record<number, Set<number>>>(
    () =>
      Object.fromEntries(
        categories.map((c) => [c.id, new Set(c.optionTypeIds)]),
      ),
  );

  function refresh() {
    router.refresh();
  }

  function onAddType() {
    if (!newTypeName.trim()) return;
    startTransition(async () => {
      const slug = slugify(newTypeName, { lower: true, strict: true, locale: "ro" });
      const result = await createOptionType({ name: newTypeName.trim(), slug });
      if (result.ok) {
        setNewTypeName("");
        refresh();
      } else {
        alert(result.message);
      }
    });
  }

  function onDeleteType(id: number) {
    if (!confirm("Ștergi tipul și toate valorile lui?")) return;
    startTransition(async () => {
      const result = await deleteOptionType(id);
      if (result.ok) refresh();
      else alert(result.message);
    });
  }

  function onAddValue(typeId: number) {
    const value = (newValueByType[typeId] ?? "").trim();
    if (!value) return;
    startTransition(async () => {
      const result = await createOptionValue({
        optionTypeId: typeId,
        value,
        sortOrder: 0,
      });
      if (result.ok) {
        setNewValueByType((s) => ({ ...s, [typeId]: "" }));
        refresh();
      } else {
        alert(result.message);
      }
    });
  }

  function onDeleteValue(id: number) {
    if (!confirm("Ștergi această valoare?")) return;
    startTransition(async () => {
      const result = await deleteOptionValue(id);
      if (result.ok) refresh();
      else alert(result.message);
    });
  }

  function toggleAssoc(categoryId: number, optionTypeId: number) {
    setAssocByCategory((s) => {
      const current = new Set(s[categoryId] ?? []);
      if (current.has(optionTypeId)) current.delete(optionTypeId);
      else current.add(optionTypeId);
      return { ...s, [categoryId]: current };
    });
  }

  function onSaveAssoc(categoryId: number) {
    const ids = Array.from(assocByCategory[categoryId] ?? []);
    startTransition(async () => {
      const result = await setCategoryOptionTypes(categoryId, ids);
      if (result.ok) refresh();
      else alert(result.message);
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <FormSection
        title="Ce poate alege clientul"
      >
        <div className="flex gap-2">
          <input
            className={inputClass}
            placeholder="De exemplu Diametru"
            aria-label="Numele tipului nou"
            value={newTypeName}
            onChange={(e) => setNewTypeName(e.target.value)}
          />
          <button
            type="button"
            onClick={onAddType}
            disabled={pending}
            className="btn btn-primary shrink-0"
          >
            <Plus className="h-4 w-4" /> Adaugă
          </button>
        </div>

        <div className="space-y-4">
          {optionTypes.length === 0 && (
            <p className="text-[15px] text-[var(--color-text-muted)]">
              Niciun tip definit încă.
            </p>
          )}
          {optionTypes.map((t) => (
            <div
              key={t.id}
              className="border-t border-[var(--color-line)] pt-4 first:border-t-0 first:pt-0"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-[16px] font-bold">{t.name}</p>
                <button
                  type="button"
                  onClick={() => onDeleteType(t.id)}
                  className="flex h-11 w-11 items-center justify-center rounded-full text-rose-700 hover:bg-rose-50"
                  aria-label={`Șterge ${t.name}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {t.values.length === 0 && (
                  <span className="text-[14px] text-[var(--color-text-muted)]">
                    Nicio valoare.
                  </span>
                )}
                {t.values.map((v) => (
                  <span
                    key={v.id}
                    className="inline-flex min-h-9 items-center rounded-xl bg-[var(--color-surface)] pl-3 text-[15px]"
                  >
                    {v.value}
                    <button
                      type="button"
                      onClick={() => onDeleteValue(v.id)}
                      aria-label={`Șterge ${v.value}`}
                      className="flex h-9 w-9 items-center justify-center text-[var(--color-text-muted)] hover:text-rose-700"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </span>
                ))}
              </div>

              <div className="mt-3 flex gap-2">
                <input
                  className={inputClass}
                  placeholder="Valoare nouă, de exemplu 8 mm"
                  aria-label={`Valoare nouă la ${t.name}`}
                  value={newValueByType[t.id] ?? ""}
                  onChange={(e) =>
                    setNewValueByType((s) => ({
                      ...s,
                      [t.id]: e.target.value,
                    }))
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      onAddValue(t.id);
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={() => onAddValue(t.id)}
                  disabled={pending}
                  aria-label={`Adaugă la ${t.name}`}
                  className="btn btn-line shrink-0"
                >
                  <Plus className="h-5 w-5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </FormSection>

      <FormSection
        title="La fiecare categorie"
        description="Apasă pe ce se poate alege la produsele din ea."
      >
        <div className="space-y-4">
          {categories.length === 0 && (
            <p className="text-[15px] text-[var(--color-text-muted)]">
              Nu există categorii.
            </p>
          )}
          {categories.map((c) => {
            const selected = assocByCategory[c.id] ?? new Set<number>();
            const changed =
              selected.size !== c.optionTypeIds.length ||
              c.optionTypeIds.some((id) => !selected.has(id));
            return (
              <div key={c.id} className="border-t border-[var(--color-line)] pt-4 first:border-t-0 first:pt-0">
                <p className="text-[16px] font-bold">{c.name}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {optionTypes.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      aria-pressed={selected.has(t.id)}
                      onClick={() => toggleAssoc(c.id, t.id)}
                      className="chip"
                    >
                      {t.name}
                    </button>
                  ))}
                  {changed && (
                    <button
                      type="button"
                      onClick={() => onSaveAssoc(c.id)}
                      disabled={pending}
                      className="btn btn-primary"
                    >
                      Salvează
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </FormSection>
    </div>
  );
}
