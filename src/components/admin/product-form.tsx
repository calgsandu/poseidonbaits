"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import slugify from "slugify";
import { FieldLabel, inputClass } from "@/components/admin/ui";
import {
  createProduct,
  deleteProduct,
  updateProduct,
} from "@/actions/products";
import type { ProductFormInput } from "@/lib/validations/admin";

type Option = { id: number; name: string };

type Props = {
  mode: "create" | "edit";
  id?: string;
  initialValues: Partial<ProductFormInput>;
  categories: Option[];
};

function makeSlug(value: string) {
  return slugify(value, { lower: true, strict: true, locale: "ro" });
}

export function ProductForm({ mode, id, initialValues, categories }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<string, string[]>>
  >({});

  const [values, setValues] = useState<ProductFormInput>({
    name: initialValues.name ?? "",
    slug: initialValues.slug ?? "",
    description: initialValues.description ?? "",
    categoryId: initialValues.categoryId ?? "",
    basePrice: initialValues.basePrice ?? 0,
    compareAtPrice: initialValues.compareAtPrice ?? "",
    weight: initialValues.weight ?? "",
    isActive: initialValues.isActive ?? true,
    isFeatured: initialValues.isFeatured ?? false,
    isNew: initialValues.isNew ?? false,
    isPromotion: initialValues.isPromotion ?? false,
    promotionLabel: initialValues.promotionLabel ?? "",
    promotionDescription: initialValues.promotionDescription ?? "",
    sortOrder: initialValues.sortOrder ?? 0,
    seoTitle: initialValues.seoTitle ?? "",
    seoDescription: initialValues.seoDescription ?? "",
  });

  function setField<K extends keyof ProductFormInput>(
    key: K,
    value: ProductFormInput[K],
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
          ? await createProduct(values)
          : await updateProduct(id!, values);
      if (!result.ok) {
        setError(result.message);
        setFieldErrors(result.fieldErrors ?? {});
        return;
      }
      if (mode === "create" && "id" in result && result.id) {
        router.push(`/admin/produse/${result.id}`);
      } else {
        router.push("/admin/produse");
      }
      router.refresh();
    });
  }

  async function onDelete() {
    if (!id) return;
    if (!confirm("Sigur ștergi acest produs și toate variantele?")) return;
    setDeleting(true);
    const result = await deleteProduct(id);
    setDeleting(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    router.push("/admin/produse");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-5 lg:col-span-2">
        <div>
          <FieldLabel htmlFor="name">Nume produs</FieldLabel>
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
            rows={5}
            className={inputClass}
            value={values.description ?? ""}
            onChange={(e) => setField("description", e.target.value)}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <FieldLabel htmlFor="basePrice">Preț de bază (MDL)</FieldLabel>
            <input
              id="basePrice"
              type="number"
              step="0.01"
              min={0}
              className={inputClass}
              value={values.basePrice}
              onChange={(e) => setField("basePrice", Number(e.target.value))}
            />
            {fieldErrors.basePrice?.[0] && (
              <p className="mt-1 text-xs text-rose-600">
                {fieldErrors.basePrice[0]}
              </p>
            )}
          </div>
          <div>
            <FieldLabel htmlFor="compareAtPrice">Preț comparativ</FieldLabel>
            <input
              id="compareAtPrice"
              type="number"
              step="0.01"
              min={0}
              className={inputClass}
              value={values.compareAtPrice === "" ? "" : values.compareAtPrice}
              onChange={(e) =>
                setField(
                  "compareAtPrice",
                  e.target.value === "" ? "" : Number(e.target.value),
                )
              }
            />
          </div>
          <div>
            <FieldLabel htmlFor="weight">Gramaj / cantitate</FieldLabel>
            <input
              id="weight"
              className={inputClass}
              value={values.weight ?? ""}
              onChange={(e) => setField("weight", e.target.value)}
              placeholder="ex: 22 gr"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <FieldLabel htmlFor="promotionLabel">Etichetă promoție</FieldLabel>
            <input
              id="promotionLabel"
              className={inputClass}
              value={values.promotionLabel ?? ""}
              onChange={(e) => setField("promotionLabel", e.target.value)}
              placeholder="Bestseller, -20%..."
            />
          </div>
          <div>
            <FieldLabel htmlFor="promotionDescription">
              Descriere promoție
            </FieldLabel>
            <input
              id="promotionDescription"
              className={inputClass}
              value={values.promotionDescription ?? ""}
              onChange={(e) =>
                setField("promotionDescription", e.target.value)
              }
            />
          </div>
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
          <FieldLabel htmlFor="categoryId">Categorie</FieldLabel>
          <select
            id="categoryId"
            className={inputClass}
            value={
              values.categoryId === "" ? "" : String(values.categoryId ?? "")
            }
            onChange={(e) =>
              setField(
                "categoryId",
                e.target.value === "" ? "" : Number(e.target.value),
              )
            }
          >
            <option value="">— fără —</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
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

        <div className="space-y-2 rounded-xl border border-black/5 bg-[var(--color-surface)]/60 p-4 text-sm">
          <label className="flex items-center justify-between">
            <span>Activ</span>
            <input
              type="checkbox"
              checked={values.isActive ?? true}
              onChange={(e) => setField("isActive", e.target.checked)}
            />
          </label>
          <label className="flex items-center justify-between">
            <span>Featured (bestseller)</span>
            <input
              type="checkbox"
              checked={values.isFeatured ?? false}
              onChange={(e) => setField("isFeatured", e.target.checked)}
            />
          </label>
          <label className="flex items-center justify-between">
            <span>Nou</span>
            <input
              type="checkbox"
              checked={values.isNew ?? false}
              onChange={(e) => setField("isNew", e.target.checked)}
            />
          </label>
          <label className="flex items-center justify-between">
            <span>Promoție</span>
            <input
              type="checkbox"
              checked={values.isPromotion ?? false}
              onChange={(e) => setField("isPromotion", e.target.checked)}
            />
          </label>
        </div>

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
                ? "Creează produs"
                : "Salvează"}
          </button>
          {mode === "edit" && (
            <button
              type="button"
              onClick={onDelete}
              disabled={deleting}
              className="h-11 rounded-full border border-rose-200 bg-white text-sm font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-60"
            >
              {deleting ? "Se șterge..." : "Șterge produs"}
            </button>
          )}
        </div>
      </aside>
    </form>
  );
}
