"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import slugify from "slugify";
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
import { Select } from "@/components/ui/select";
import { ImageUploader } from "@/components/admin/image-uploader";
import {
  createCategory,
  deleteCategory,
  updateCategory,
} from "@/actions/categories";
import type { CategoryFormInput } from "@/lib/validations/admin";

type ParentOption = { id: number; name: string };

type Props = {
  mode: "create" | "edit";
  id?: number;
  initialValues: Partial<CategoryFormInput>;
  parents: ParentOption[];
};

function makeSlug(value: string) {
  return slugify(value, { lower: true, strict: true, locale: "ro" });
}

export function CategoryForm({ mode, id, initialValues, parents }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<string, string[]>>
  >({});

  const [values, setValues] = useState<CategoryFormInput>({
    name: initialValues.name ?? "",
    slug: initialValues.slug ?? "",
    description: initialValues.description ?? "",
    imageUrl: initialValues.imageUrl ?? "",
    parentId: initialValues.parentId ?? "",
    sortOrder: initialValues.sortOrder ?? 0,
    isVisible: initialValues.isVisible ?? true,
    seoTitle: initialValues.seoTitle ?? "",
    seoDescription: initialValues.seoDescription ?? "",
  });

  function setField<K extends keyof CategoryFormInput>(
    key: K,
    value: CategoryFormInput[K],
  ) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});
    startTransition(async () => {
      const result =
        mode === "create"
          ? await createCategory(values)
          : await updateCategory(id!, values);
      if (!result.ok) {
        setError(result.message);
        setFieldErrors(result.fieldErrors ?? {});
        return;
      }
      router.push("/admin/categorii");
      router.refresh();
    });
  }

  async function onDelete() {
    if (!id) return;
    if (!confirm("Sigur ștergi această categorie?")) return;
    setDeleting(true);
    const result = await deleteCategory(id);
    setDeleting(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    router.push("/admin/categorii");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <FormSection title="Informații de bază">
            <Field
              label="Nume"
              htmlFor="name"
              required
              error={fieldErrors.name?.[0]}
            >
              <input
                id="name"
                className={inputClass}
                value={values.name}
                onChange={(e) => {
                  const v = e.target.value;
                  setField("name", v);
                  if (!initialValues.slug) setField("slug", makeSlug(v));
                }}
              />
            </Field>

            <Field
              label="Adresa paginii"
              htmlFor="slug"
              hint="Se face singură din nume."
              helper={`/categorie/${values.slug || "nume-categorie"}`}
              error={fieldErrors.slug?.[0]}
            >
              <input
                id="slug"
                className={inputClass}
                value={values.slug}
                onChange={(e) => setField("slug", makeSlug(e.target.value))}
              />
            </Field>

            <Field label="Descriere" htmlFor="description">
              <textarea
                id="description"
                rows={4}
                className={inputClass}
                value={values.description ?? ""}
                onChange={(e) => setField("description", e.target.value)}
              />
            </Field>

            <Field
              label="Imagine categorie"
              hint="Apare pe cardul de categorie. Drag & drop, paste (Ctrl+V) sau click."
            >
              <ImageUploader
                value={values.imageUrl ?? ""}
                folder="categories"
                aspect="video"
                onUploaded={(r) => setField("imageUrl", r.url)}
                onClear={() => setField("imageUrl", "")}
              />
            </Field>
          </FormSection>

          <FormSection title="Pe Google">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Titlu" htmlFor="seoTitle">
                <input
                  id="seoTitle"
                  className={inputClass}
                  value={values.seoTitle ?? ""}
                  onChange={(e) => setField("seoTitle", e.target.value)}
                />
              </Field>
              <Field label="Descriere scurtă" htmlFor="seoDescription">
                <input
                  id="seoDescription"
                  className={inputClass}
                  value={values.seoDescription ?? ""}
                  onChange={(e) => setField("seoDescription", e.target.value)}
                />
              </Field>
            </div>
          </FormSection>
        </div>

        <aside className="space-y-6">
          <FormSection title="Organizare">
            <Field
              label="Categorie părinte"
              htmlFor="parentId"
              hint="Folosește pentru subcategorii."
            >
              <Select
                id="parentId"
                value={values.parentId === "" ? "" : String(values.parentId ?? "")}
                onChange={(e) =>
                  setField(
                    "parentId",
                    e.target.value === "" ? "" : Number(e.target.value),
                  )
                }
              >
                <option value="">Fără</option>
                {parents
                  .filter((p) => p.id !== id)
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
              </Select>
            </Field>

            <Field
              label="Ordine afișare"
              htmlFor="sortOrder"
              hint="Mai mic = apare mai sus."
            >
              <NumberInput
                id="sortOrder"
                min={0}
                value={values.sortOrder ?? 0}
                onValueChange={(n) => setField("sortOrder", n)}
                onChange={(e) => setField("sortOrder", Number(e.target.value))}
              />
            </Field>
          </FormSection>

          <FormSection title="Vizibilitate">
            <Checkbox
              id="isVisible"
              label="Vizibilă pe site"
              description="Apare în meniu și în liste."
              checked={values.isVisible ?? true}
              onChange={(e) => setField("isVisible", e.target.checked)}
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
            {deleting ? "Se șterge..." : "Șterge"}
          </DangerButton>
        )}
        <PrimaryButton type="submit" disabled={pending}>
          {pending ? "Se salvează..." : mode === "create" ? "Creează" : "Salvează"}
        </PrimaryButton>
      </StickyActionBar>
    </form>
  );
}
