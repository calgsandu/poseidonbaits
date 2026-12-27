"use client";

import { Plus } from "lucide-react";
import { move, RowButtons } from "@/components/admin/about-extras-fields";
import { ImageUploader } from "@/components/admin/image-uploader";
import { Field, FormSection, inputClass } from "@/components/admin/ui";
import type { PartnerStore } from "@/lib/partner-stores";

export function PartnerStoresFields({
  value: stores,
  onChange,
}: {
  value: PartnerStore[];
  onChange: (update: (previous: PartnerStore[]) => PartnerStore[]) => void;
}) {
  return (
    <FormSection
      title="Magazine"
      description="Magazinele apar pe site în ordinea de aici."
    >
      {stores.map((store, i) => {
        // By id, not index: an upload can finish after the block was moved.
        const setStore = (patch: Partial<PartnerStore>) =>
          onChange((list) =>
            list.map((s) => (s.id === store.id ? { ...s, ...patch } : s)),
          );
        return (
          <div
            key={store.id}
            className="space-y-3 rounded-xl border border-[var(--color-primary)]/10 p-4"
          >
            <div className="flex items-center justify-between">
              <span className="font-display text-lg text-[var(--color-primary)]">
                {String(i + 1).padStart(2, "0")}
              </span>
              <RowButtons
                name={store.name || `magazinul ${i + 1}`}
                index={i}
                count={stores.length}
                onMove={(to) => onChange((list) => move(list, i, to))}
                onRemove={() =>
                  onChange((list) => list.filter((s) => s.id !== store.id))
                }
              />
            </div>
            <div className="grid gap-4 md:grid-cols-[15rem_1fr]">
              <ImageUploader
                value={store.image ?? undefined}
                onUploaded={({ url }) => setStore({ image: url })}
                onClear={() => setStore({ image: null })}
              />
              <div className="space-y-3">
                <Field label="Titlu" htmlFor={`name-${store.id}`} required>
                  <input
                    id={`name-${store.id}`}
                    required
                    maxLength={150}
                    className={inputClass}
                    value={store.name}
                    onChange={(e) => setStore({ name: e.target.value })}
                  />
                </Field>
                <Field label="Adresă" htmlFor={`address-${store.id}`}>
                  <textarea
                    id={`address-${store.id}`}
                    rows={2}
                    maxLength={500}
                    className={inputClass}
                    value={store.address}
                    onChange={(e) => setStore({ address: e.target.value })}
                  />
                </Field>
                <Field
                  label="Contact"
                  htmlFor={`contact-${store.id}`}
                  helper="Telefon, email sau link, fiecare pe rândul lui."
                >
                  <textarea
                    id={`contact-${store.id}`}
                    rows={2}
                    maxLength={500}
                    className={inputClass}
                    value={store.contact}
                    onChange={(e) => setStore({ contact: e.target.value })}
                  />
                </Field>
              </div>
            </div>
          </div>
        );
      })}
      <button
        type="button"
        onClick={() =>
          onChange((list) => [
            ...list,
            {
              id: crypto.randomUUID(),
              image: null,
              name: "",
              address: "",
              contact: "",
            },
          ])
        }
        className="motion-press inline-flex h-10 items-center gap-2 rounded-full border border-[var(--color-primary)]/20 bg-white px-4 text-[15px] font-semibold text-[var(--color-primary)] hover:bg-[var(--color-surface)]"
      >
        <Plus className="h-4 w-4" />
        Adaugă un magazin
      </button>
    </FormSection>
  );
}
