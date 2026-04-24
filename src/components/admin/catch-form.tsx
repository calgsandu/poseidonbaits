"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { FieldLabel, inputClass } from "@/components/admin/ui";
import {
  createCatch,
  deleteCatch,
  updateCatch,
} from "@/actions/gallery";
import type { CatchFormInput } from "@/lib/validations/admin";

type Props = {
  mode: "create" | "edit";
  id?: string;
  initialValues: Partial<CatchFormInput>;
};

export function CatchForm({ mode, id, initialValues }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [values, setValues] = useState<CatchFormInput>({
    imageUrl: initialValues.imageUrl ?? "",
    imagePublicId: initialValues.imagePublicId ?? "",
    fishType: initialValues.fishType ?? "",
    weight: initialValues.weight ?? "",
    description: initialValues.description ?? "",
    caughtBy: initialValues.caughtBy ?? "",
    caughtAt: initialValues.caughtAt ?? "",
    location: initialValues.location ?? "",
    isFeatured: initialValues.isFeatured ?? false,
    sortOrder: initialValues.sortOrder ?? 0,
  });

  function setField<K extends keyof CatchFormInput>(
    key: K,
    value: CatchFormInput[K],
  ) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const result =
        mode === "create"
          ? await createCatch(values)
          : await updateCatch(id!, values);
      if (!result.ok) {
        setError(result.message);
        return;
      }
      router.push("/admin/galerie");
      router.refresh();
    });
  }

  async function onDelete() {
    if (!id) return;
    if (!confirm("Ștergi această captură?")) return;
    setDeleting(true);
    const result = await deleteCatch(id);
    setDeleting(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    router.push("/admin/galerie");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-5 lg:col-span-2">
        <div>
          <FieldLabel htmlFor="imageUrl">URL imagine (Cloudinary)</FieldLabel>
          <input
            id="imageUrl"
            className={inputClass}
            value={values.imageUrl}
            onChange={(e) => setField("imageUrl", e.target.value)}
          />
        </div>

        <div>
          <FieldLabel htmlFor="imagePublicId">
            Cloudinary public_id
          </FieldLabel>
          <input
            id="imagePublicId"
            className={inputClass}
            value={values.imagePublicId}
            onChange={(e) => setField("imagePublicId", e.target.value)}
          />
        </div>

        {values.imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={values.imageUrl}
            alt=""
            className="aspect-video w-full rounded-xl object-cover"
          />
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <FieldLabel htmlFor="fishType">Tip pește</FieldLabel>
            <input
              id="fishType"
              className={inputClass}
              value={values.fishType ?? ""}
              onChange={(e) => setField("fishType", e.target.value)}
              placeholder="Crap comun, Amur, Novac..."
            />
          </div>
          <div>
            <FieldLabel htmlFor="weight">Greutate</FieldLabel>
            <input
              id="weight"
              className={inputClass}
              value={values.weight ?? ""}
              onChange={(e) => setField("weight", e.target.value)}
              placeholder="12.4 kg"
            />
          </div>
          <div>
            <FieldLabel htmlFor="caughtBy">Pescar</FieldLabel>
            <input
              id="caughtBy"
              className={inputClass}
              value={values.caughtBy ?? ""}
              onChange={(e) => setField("caughtBy", e.target.value)}
            />
          </div>
          <div>
            <FieldLabel htmlFor="caughtAt">Data capturii</FieldLabel>
            <input
              id="caughtAt"
              type="date"
              className={inputClass}
              value={values.caughtAt ?? ""}
              onChange={(e) => setField("caughtAt", e.target.value)}
            />
          </div>
          <div className="sm:col-span-2">
            <FieldLabel htmlFor="location">Locație</FieldLabel>
            <input
              id="location"
              className={inputClass}
              value={values.location ?? ""}
              onChange={(e) => setField("location", e.target.value)}
            />
          </div>
        </div>

        <div>
          <FieldLabel htmlFor="description">Descriere</FieldLabel>
          <textarea
            id="description"
            rows={4}
            className={inputClass}
            value={values.description ?? ""}
            onChange={(e) => setField("description", e.target.value)}
          />
        </div>
      </div>

      <aside className="space-y-5">
        <div>
          <FieldLabel htmlFor="sortOrder">Ordine afișare</FieldLabel>
          <input
            id="sortOrder"
            type="number"
            min={0}
            className={inputClass}
            value={values.sortOrder ?? 0}
            onChange={(e) => setField("sortOrder", Number(e.target.value))}
          />
        </div>

        <label className="flex items-center justify-between rounded-xl border border-black/5 bg-[var(--color-surface)]/60 p-3 text-sm">
          <span>Afișare pe homepage</span>
          <input
            type="checkbox"
            checked={values.isFeatured ?? false}
            onChange={(e) => setField("isFeatured", e.target.checked)}
          />
        </label>

        {error && (
          <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">
            {error}
          </p>
        )}

        <div className="flex flex-col gap-2">
          <button
            type="submit"
            disabled={pending}
            className="h-11 rounded-full bg-[var(--color-primary)] text-sm font-bold uppercase tracking-wider text-white transition hover:bg-[var(--color-primary-hover)] disabled:opacity-60"
          >
            {pending
              ? "Se salvează..."
              : mode === "create"
                ? "Adaugă"
                : "Salvează"}
          </button>
          {mode === "edit" && (
            <button
              type="button"
              onClick={onDelete}
              disabled={deleting}
              className="h-11 rounded-full border border-rose-200 bg-white text-sm font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-60"
            >
              {deleting ? "Se șterge..." : "Șterge captura"}
            </button>
          )}
        </div>
      </aside>
    </form>
  );
}
