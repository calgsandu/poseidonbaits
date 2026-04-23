"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import slugify from "slugify";
import { Trash2, Plus } from "lucide-react";
import {
  createOptionType,
  createOptionValue,
  deleteOptionType,
  deleteOptionValue,
  removeCategoryOptionType,
  setCategoryOptionTypes,
} from "@/actions/variants";
import { Card, FieldLabel, inputClass } from "@/components/admin/ui";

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

  function onRemoveAssoc(categoryId: number, optionTypeId: number) {
    startTransition(async () => {
      const result = await removeCategoryOptionType(categoryId, optionTypeId);
      if (result.ok) {
        setAssocByCategory((s) => {
          const current = new Set(s[categoryId] ?? []);
          current.delete(optionTypeId);
          return { ...s, [categoryId]: current };
        });
        refresh();
      }
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <h2 className="font-display text-xl uppercase tracking-[0.05em]">
          Tipuri de opțiuni
        </h2>
        <p className="mt-1 text-sm text-[var(--color-text-muted)]">
          Ex: Diametru, Gramaj, Aromă.
        </p>

        <div className="mt-4 flex gap-2">
          <input
            className={inputClass}
            placeholder="Nume tip (ex: Diametru)"
            value={newTypeName}
            onChange={(e) => setNewTypeName(e.target.value)}
          />
          <button
            type="button"
            onClick={onAddType}
            disabled={pending}
            className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-xl bg-[var(--color-primary)] px-4 text-sm font-bold uppercase tracking-wider text-white disabled:opacity-60"
          >
            <Plus className="h-4 w-4" /> Adaugă
          </button>
        </div>

        <div className="mt-5 space-y-4">
          {optionTypes.length === 0 && (
            <p className="text-sm text-[var(--color-text-muted)]">
              Niciun tip definit încă.
            </p>
          )}
          {optionTypes.map((t) => (
            <div
              key={t.id}
              className="rounded-xl border border-black/5 bg-[var(--color-surface)]/60 p-4"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-semibold">{t.name}</p>
                  <p className="text-xs text-[var(--color-text-muted)]">
                    {t.slug}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteType(t.id)}
                  className="text-rose-600 hover:text-rose-700"
                  aria-label="Șterge tip"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {t.values.length === 0 && (
                  <span className="text-xs text-[var(--color-text-muted)]">
                    Nicio valoare.
                  </span>
                )}
                {t.values.map((v) => (
                  <span
                    key={v.id}
                    className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-semibold"
                  >
                    {v.value}
                    <button
                      type="button"
                      onClick={() => onDeleteValue(v.id)}
                      className="text-rose-500 hover:text-rose-700"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>

              <div className="mt-3 flex gap-2">
                <input
                  className={`${inputClass} h-9 py-1 text-sm`}
                  placeholder="Nouă valoare (ex: 8mm)"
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
                  className="h-9 shrink-0 rounded-lg bg-[var(--color-primary)] px-3 text-xs font-bold uppercase text-white disabled:opacity-60"
                >
                  +
                </button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <h2 className="font-display text-xl uppercase tracking-[0.05em]">
          Asociere categorii
        </h2>
        <p className="mt-1 text-sm text-[var(--color-text-muted)]">
          Alege ce tipuri de opțiuni sunt disponibile pe fiecare categorie.
        </p>

        <div className="mt-4 space-y-4">
          {categories.length === 0 && (
            <p className="text-sm text-[var(--color-text-muted)]">
              Nu există categorii.
            </p>
          )}
          {categories.map((c) => {
            const selected = assocByCategory[c.id] ?? new Set<number>();
            return (
              <div
                key={c.id}
                className="rounded-xl border border-black/5 bg-[var(--color-surface)]/60 p-4"
              >
                <div className="flex items-center justify-between">
                  <p className="font-semibold">{c.name}</p>
                  <button
                    type="button"
                    onClick={() => onSaveAssoc(c.id)}
                    disabled={pending}
                    className="h-8 rounded-full bg-[var(--color-primary)] px-3 text-xs font-bold uppercase text-white disabled:opacity-60"
                  >
                    Salvează
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {optionTypes.map((t) => {
                    const isActive = selected.has(t.id);
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => toggleAssoc(c.id, t.id)}
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition ${
                          isActive
                            ? "bg-[var(--color-primary)] text-white"
                            : "bg-white text-[var(--color-primary)] hover:bg-[var(--color-surface)]"
                        }`}
                      >
                        {t.name}
                        {isActive && c.optionTypeIds.includes(t.id) && (
                          <span
                            role="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onRemoveAssoc(c.id, t.id);
                            }}
                            className="opacity-80 hover:opacity-100"
                          >
                            ×
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
