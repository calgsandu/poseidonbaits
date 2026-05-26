"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { Field, FormSection, inputClass } from "@/components/admin/ui";
import { Select } from "@/components/ui/select";
import { deleteSetting, upsertSetting } from "@/actions/settings";

type SettingRow = {
  key: string;
  value: string;
  type: "string" | "number" | "boolean" | "json";
};

type Props = {
  initial: SettingRow[];
  suggestions: { key: string; hint: string; type: SettingRow["type"] }[];
};

export function SettingsEditor({ initial, suggestions }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [newKey, setNewKey] = useState("");
  const [newType, setNewType] = useState<SettingRow["type"]>("string");
  const [newValue, setNewValue] = useState("");

  function save(row: SettingRow) {
    setFeedback(null);
    setError(null);
    startTransition(async () => {
      const result = await upsertSetting(row);
      if (!result.ok) setError(result.message);
      else {
        setFeedback(result.message);
        router.refresh();
      }
    });
  }

  function onDelete(key: string) {
    if (!confirm(`Ștergi setarea "${key}"?`)) return;
    startTransition(async () => {
      const result = await deleteSetting(key);
      if (!result.ok) setError(result.message);
      else router.refresh();
    });
  }

  function onAdd() {
    if (!newKey.trim()) return;
    save({ key: newKey.trim(), value: newValue, type: newType });
    setNewKey("");
    setNewValue("");
    setNewType("string");
  }

  const existingKeys = new Set(initial.map((s) => s.key));
  const missingSuggestions = suggestions.filter((s) => !existingKeys.has(s.key));

  return (
    <div className="space-y-6">
      {(feedback || error) && (
        <div
          className={`rounded-lg px-3 py-2 text-xs ${
            error
              ? "bg-rose-50 text-rose-700"
              : "bg-emerald-50 text-emerald-700"
          }`}
        >
          {error ?? feedback}
        </div>
      )}

      <FormSection
        title="Setări existente"
        description="Editează valorile salvate. Tipul controlează cum sunt interpretate."
      >
        {initial.length === 0 && (
          <p className="text-sm text-[var(--color-text-muted)]">
            Nicio setare salvată încă.
          </p>
        )}
        <div className="space-y-3">
          {initial.map((row) => (
            <SettingRowEditor
              key={row.key}
              row={row}
              pending={pending}
              onSave={save}
              onDelete={() => onDelete(row.key)}
            />
          ))}
        </div>
      </FormSection>

      <FormSection title="Adaugă setare nouă">
        <div className="grid gap-3 sm:grid-cols-[1fr_9rem_auto]">
          <Field label="Cheie" htmlFor="new-key">
            <input
              id="new-key"
              className={inputClass}
              value={newKey}
              onChange={(e) => setNewKey(e.target.value)}
              placeholder="ex: shipping_cost_default"
            />
          </Field>
          <Field label="Tip" htmlFor="new-type">
            <Select
              id="new-type"
              value={newType}
              onChange={(e) =>
                setNewType(e.target.value as SettingRow["type"])
              }
            >
              <option value="string">Text</option>
              <option value="number">Număr</option>
              <option value="boolean">Boolean</option>
              <option value="json">JSON</option>
            </Select>
          </Field>
          <div className="flex items-end">
            <button
              type="button"
              onClick={onAdd}
              disabled={pending || !newKey.trim()}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[var(--color-primary)] px-4 text-sm font-bold uppercase tracking-wider text-white transition hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              <Plus className="h-4 w-4" />
              Adaugă
            </button>
          </div>
          <Field label="Valoare" htmlFor="new-value" className="sm:col-span-3">
            <textarea
              id="new-value"
              rows={3}
              className={inputClass}
              value={newValue}
              onChange={(e) => setNewValue(e.target.value)}
            />
          </Field>
        </div>

        {missingSuggestions.length > 0 && (
          <div className="mt-2 border-t border-[var(--color-primary)]/8 pt-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-primary-light)]">
              Recomandate
            </p>
            <div className="flex flex-wrap gap-2">
              {missingSuggestions.map((s) => (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => {
                    setNewKey(s.key);
                    setNewType(s.type);
                  }}
                  className="rounded-full border border-[var(--color-primary)]/20 bg-white px-3 py-1 text-xs font-semibold text-[var(--color-primary)] transition hover:bg-[var(--color-surface)]"
                  title={s.hint}
                >
                  {s.key}
                </button>
              ))}
            </div>
          </div>
        )}
      </FormSection>
    </div>
  );
}

function SettingRowEditor({
  row,
  pending,
  onSave,
  onDelete,
}: {
  row: SettingRow;
  pending: boolean;
  onSave: (next: SettingRow) => void;
  onDelete: () => void;
}) {
  const [value, setValue] = useState(row.value);
  const [type, setType] = useState<SettingRow["type"]>(row.type);
  const dirty = value !== row.value || type !== row.type;

  const isMultiline = type === "json" || value.length > 60;

  return (
    <div className="grid gap-3 rounded-xl border border-[var(--color-primary)]/12 bg-[var(--color-surface)] p-3 sm:grid-cols-[minmax(0,1fr)_8rem_auto]">
      <div className="min-w-0 sm:col-span-2">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-primary-light)]">
          {row.key}
        </p>
        {isMultiline ? (
          <textarea
            rows={3}
            className={`${inputClass} mt-1.5 font-mono text-xs`}
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
        ) : (
          <input
            className={`${inputClass} mt-1.5`}
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
        )}
      </div>
      <div className="flex items-end gap-2 sm:col-span-2 sm:justify-between">
        <Select
          className="w-28 shrink-0"
          value={type}
          onChange={(e) => setType(e.target.value as SettingRow["type"])}
        >
          <option value="string">Text</option>
          <option value="number">Număr</option>
          <option value="boolean">Boolean</option>
          <option value="json">JSON</option>
        </Select>
        <div className="flex items-center gap-2">
          {dirty && (
            <button
              type="button"
              disabled={pending}
              onClick={() => onSave({ key: row.key, value, type })}
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[var(--color-primary)] px-3 text-xs font-bold uppercase text-white transition hover:bg-[var(--color-primary-hover)] disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" />
              Salvează
            </button>
          )}
          <button
            type="button"
            onClick={onDelete}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-rose-600 transition hover:bg-rose-50"
            aria-label="Șterge"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
