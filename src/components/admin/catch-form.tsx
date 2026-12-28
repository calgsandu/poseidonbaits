"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  DangerButton,
  Field,
  FormSection,
  PrimaryButton,
  StickyActionBar,
  inputClass,
} from "@/components/admin/ui";
import { Checkbox } from "@/components/ui/checkbox";
import { NumberInput } from "@/components/ui/number-input";
import { ImageUploader } from "@/components/admin/image-uploader";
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
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <FormSection title="Imagine captură">
            <ImageUploader
              value={values.imageUrl}
              folder="gallery"
              aspect="video"
              onUploaded={(r) => {
                setField("imageUrl", r.url);
                setField("imagePublicId", r.publicId);
              }}
              onClear={() => {
                setField("imageUrl", "");
                setField("imagePublicId", "");
              }}
            />
          </FormSection>

          <FormSection title="Detalii captură">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Tip pește" htmlFor="fishType">
                <input
                  id="fishType"
                  className={inputClass}
                  value={values.fishType ?? ""}
                  onChange={(e) => setField("fishType", e.target.value)}
                  placeholder="Crap comun, Amur, Novac..."
                />
              </Field>
              <Field label="Greutate" htmlFor="weight">
                <input
                  id="weight"
                  className={inputClass}
                  value={values.weight ?? ""}
                  onChange={(e) => setField("weight", e.target.value)}
                  placeholder="12.4 kg"
                />
              </Field>
              <Field label="Pescar" htmlFor="caughtBy">
                <input
                  id="caughtBy"
                  className={inputClass}
                  value={values.caughtBy ?? ""}
                  onChange={(e) => setField("caughtBy", e.target.value)}
                />
              </Field>
              <Field label="Data capturii" htmlFor="caughtAt">
                <input
                  id="caughtAt"
                  type="date"
                  className={inputClass}
                  value={values.caughtAt ?? ""}
                  onChange={(e) => setField("caughtAt", e.target.value)}
                />
              </Field>
              <Field label="Locație" htmlFor="location" className="sm:col-span-2">
                <input
                  id="location"
                  className={inputClass}
                  value={values.location ?? ""}
                  onChange={(e) => setField("location", e.target.value)}
                />
              </Field>
            </div>
            <Field label="Descriere" htmlFor="description">
              <textarea
                id="description"
                rows={4}
                className={inputClass}
                value={values.description ?? ""}
                onChange={(e) => setField("description", e.target.value)}
              />
            </Field>
          </FormSection>
        </div>

        <aside className="space-y-6">
          <FormSection title="Organizare">
            <Field
              label="Ordine afișare"
              htmlFor="sortOrder"
              hint="Mai mic = apare mai sus în galerie."
            >
              <NumberInput
                id="sortOrder"
                min={0}
                value={values.sortOrder ?? 0}
                onValueChange={(n) => setField("sortOrder", n)}
                onChange={(e) => setField("sortOrder", Number(e.target.value))}
              />
            </Field>
            <Checkbox
              id="isFeatured"
              label="Afișare pe prima pagină"
              description="Apare în galeria de capturi de pe pagina principală."
              checked={values.isFeatured ?? false}
              onChange={(e) => setField("isFeatured", e.target.checked)}
            />
          </FormSection>

          {error && (
            <p className="rounded-lg bg-rose-50 px-3 py-2 text-[14px] text-rose-700">
              {error}
            </p>
          )}
        </aside>
      </div>

      <StickyActionBar>
        {mode === "edit" && (
          <DangerButton type="button" onClick={onDelete} disabled={deleting}>
            {deleting ? "Se șterge..." : "Șterge captura"}
          </DangerButton>
        )}
        <PrimaryButton type="submit" disabled={pending}>
          {pending
            ? "Se salvează..."
            : mode === "create"
              ? "Adaugă"
              : "Salvează"}
        </PrimaryButton>
      </StickyActionBar>
    </form>
  );
}
