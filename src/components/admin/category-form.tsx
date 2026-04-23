"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import slugify from "slugify";
import { FieldLabel, inputClass } from "@/components/admin/ui";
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
    <form onSubmit={onSubmit} className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-5 lg:col-span-2">
        <div>
          <FieldLabel htmlFor="name">Nume</FieldLabel>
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
          {fieldErrors.name?.[0] && (
            <p className="mt-1 text-xs text-rose-600">{fieldErrors.name[0]}</p>
          )}
        </div>

        <div>
          <FieldLabel htmlFor="slug">Slug</FieldLabel>
          <input
            id="slug"
            className={inputClass}
            value={values.slug}
            onChange={(e) => setField("slug", makeSlug(e.target.value))}
          />
          {fieldErrors.slug?.[0] && (
            <p className="mt-1 text-xs text-rose-600">{fieldErrors.slug[0]}</p>
          )}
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

        <div>
          <FieldLabel htmlFor="imageUrl">URL imagine (Cloudinary)</FieldLabel>
          <input
            id="imageUrl"
            className={inputClass}
            value={values.imageUrl ?? ""}
            onChange={(e) => setField("imageUrl", e.target.value)}
            placeholder="https://res.cloudinary.com/..."
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <FieldLabel htmlFor="seoTitle">SEO titlu</FieldLabel>
            <input
              id="seoTitle"
              className={inputClass}
              value={values.seoTitle ?? ""}
              onChange={(e) => setField("seoTitle", e.target.value)}
            />
          </div>
          <div>
            <FieldLabel htmlFor="seoDescription">SEO descriere</FieldLabel>
            <input
              id="seoDescription"
              className={inputClass}
              value={values.seoDescription ?? ""}
              onChange={(e) => setField("seoDescription", e.target.value)}
            />
          </div>
        </div>
      </div>

      <aside className="space-y-5">
        <div>
          <FieldLabel htmlFor="parentId">Categorie părinte</FieldLabel>
          <select
            id="parentId"
            className={inputClass}
            value={values.parentId === "" ? "" : String(values.parentId ?? "")}
            onChange={(e) =>
              setField(
                "parentId",
                e.target.value === "" ? "" : Number(e.target.value),
              )
            }
          >
            <option value="">— fără —</option>
            {parents
              .filter((p) => p.id !== id)
              .map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
          </select>
        </div>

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

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={values.isVisible ?? true}
            onChange={(e) => setField("isVisible", e.target.checked)}
          />
          Vizibilă pe site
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
            {pending ? "Se salvează..." : mode === "create" ? "Creează" : "Salvează"}
          </button>
          {mode === "edit" && (
            <button
              type="button"
              onClick={onDelete}
              disabled={deleting}
              className="h-11 rounded-full border border-rose-200 bg-white text-sm font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-60"
            >
              {deleting ? "Se șterge..." : "Șterge"}
            </button>
          )}
        </div>
      </aside>
    </form>
  );
}
