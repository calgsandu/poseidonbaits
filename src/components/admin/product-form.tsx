"use client";

import { useRouter, useSearchParams } from "next/navigation";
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
import {
  ProductImagesManager,
  type ProductImage,
  type ProductImageOptionType,
} from "@/components/admin/product-images-manager";
import { RichTextEditor } from "@/components/admin/rich-text-editor";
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
  images?: ProductImage[];
  imageOptionTypes?: ProductImageOptionType[];
  /** Sold by variant: the price is set on each variant, not here. */
  hasVariants?: boolean;
};

function makeSlug(value: string) {
  return slugify(value, { lower: true, strict: true, locale: "ro" });
}

export function ProductForm({
  mode,
  id,
  initialValues,
  categories,
  images = [],
  imageOptionTypes = [],
  hasVariants = false,
}: Props) {
  const router = useRouter();
  const listParams = useSearchParams().toString();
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

  // Back to the list as it was left (the edit link carries its filters), or to
  // the product's category.
  function goToList() {
    const query =
      listParams || (values.categoryId ? `category=${values.categoryId}` : "");
    router.push(`/admin/produse${query ? `?${query}` : ""}`);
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
        goToList();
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
    goToList();
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <FormSection
            title="Informații de bază"
            description="Date principale ale produsului, vizibile clienților."
          >
            <Field
              label="Nume produs"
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
              label="Slug"
              htmlFor="slug"
              hint="URL-ul produsului pe site. Se generează automat din nume."
              helper={`/magazin/${values.slug || "nume-produs"}`}
              error={fieldErrors.slug?.[0]}
            >
              <input
                id="slug"
                className={inputClass}
                value={values.slug}
                onChange={(e) => setField("slug", makeSlug(e.target.value))}
              />
            </Field>

            <Field label="Descriere" error={fieldErrors.description?.[0]}>
              <RichTextEditor
                label="Descriere"
                value={values.description ?? ""}
                onChange={(html) => setField("description", html)}
              />
            </Field>
          </FormSection>

          <FormSection
            title="Prețuri & cantitate"
            description={
              hasVariants
                ? "Prețul se pune la fiecare variantă, în tabelul Variante de mai jos. Pe site apare prețul variantei din poza principală."
                : undefined
            }
          >
            <div className="grid gap-4 sm:grid-cols-3">
              {!hasVariants && (
                <Field
                  label="Preț de bază (MDL)"
                  htmlFor="basePrice"
                  required
                  error={fieldErrors.basePrice?.[0]}
                >
                  <NumberInput
                    id="basePrice"
                    step={0.01}
                    min={0}
                    value={values.basePrice}
                    onValueChange={(n) => setField("basePrice", n)}
                    onChange={(e) =>
                      setField("basePrice", Number(e.target.value))
                    }
                  />
                </Field>
              )}
              <Field
                label="Preț comparativ"
                htmlFor="compareAtPrice"
                hint="Preț tăiat afișat alături — pentru reduceri."
              >
                <NumberInput
                  id="compareAtPrice"
                  step={0.01}
                  min={0}
                  value={values.compareAtPrice === "" || values.compareAtPrice === undefined ? 0 : values.compareAtPrice}
                  onValueChange={(n) => setField("compareAtPrice", n)}
                  onChange={(e) =>
                    setField(
                      "compareAtPrice",
                      e.target.value === "" ? "" : Number(e.target.value),
                    )
                  }
                />
              </Field>
              <Field
                label="Gramaj / cantitate"
                htmlFor="weight"
                hint="Text liber (ex: 22 gr, 1 kg). Apare pe card."
              >
                <input
                  id="weight"
                  className={inputClass}
                  value={values.weight ?? ""}
                  onChange={(e) => setField("weight", e.target.value)}
                  placeholder="ex: 22 gr"
                />
              </Field>
            </div>
          </FormSection>

          <FormSection
            title="Promoție"
            description="Apare ca banner promoțional între rânduri când Promoție e activă."
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Etichetă promoție" htmlFor="promotionLabel">
                <input
                  id="promotionLabel"
                  className={inputClass}
                  value={values.promotionLabel ?? ""}
                  onChange={(e) => setField("promotionLabel", e.target.value)}
                  placeholder="Bestseller, -20%..."
                />
              </Field>
              <Field
                label="Descriere promoție"
                htmlFor="promotionDescription"
              >
                <input
                  id="promotionDescription"
                  className={inputClass}
                  value={values.promotionDescription ?? ""}
                  onChange={(e) =>
                    setField("promotionDescription", e.target.value)
                  }
                />
              </Field>
            </div>
          </FormSection>

          <FormSection
            title="SEO"
            description="Titlu și descriere pentru rezultatele Google."
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="SEO titlu" htmlFor="seoTitle">
                <input
                  id="seoTitle"
                  className={inputClass}
                  value={values.seoTitle ?? ""}
                  onChange={(e) => setField("seoTitle", e.target.value)}
                />
              </Field>
              <Field label="SEO descriere" htmlFor="seoDescription">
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
          {mode === "edit" && id ? (
            <ProductImagesManager
              productId={id}
              initialImages={images}
              optionTypes={imageOptionTypes}
            />
          ) : null}

          <FormSection title="Organizare">
            <Field label="Categorie" htmlFor="categoryId">
              <Select
                id="categoryId"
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
              </Select>
            </Field>

            <Field
              label="Ordine afișare"
              htmlFor="sortOrder"
              hint="Mai mic = apare mai sus. Folosește 0 pentru implicit."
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
            <div className="space-y-3">
              <Checkbox
                id="isActive"
                label="Activ"
                description="Produsul apare pe site."
                checked={values.isActive ?? true}
                onChange={(e) => setField("isActive", e.target.checked)}
              />
              <div className="h-px bg-[var(--color-primary)]/8" />
              <Checkbox
                id="isFeatured"
                label="Featured (bestseller)"
                description="Apare în „Cele mai vândute” pe homepage."
                checked={values.isFeatured ?? false}
                onChange={(e) => setField("isFeatured", e.target.checked)}
              />
              <div className="h-px bg-[var(--color-primary)]/8" />
              <Checkbox
                id="isNew"
                label="Nou"
                description="Afișează badge „Nou” pe card."
                checked={values.isNew ?? false}
                onChange={(e) => setField("isNew", e.target.checked)}
              />
              <div className="h-px bg-[var(--color-primary)]/8" />
              <Checkbox
                id="isPromotion"
                label="Promoție"
                description="Card promoțional între rânduri."
                checked={values.isPromotion ?? false}
                onChange={(e) => setField("isPromotion", e.target.checked)}
              />
            </div>
          </FormSection>

          {error && (
            <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {error}
            </p>
          )}
        </aside>
      </div>

      <StickyActionBar>
        {mode === "edit" && (
          <DangerButton type="button" onClick={onDelete} disabled={deleting}>
            {deleting ? "Se șterge..." : "Șterge produs"}
          </DangerButton>
        )}
        <PrimaryButton type="submit" disabled={pending}>
          {pending
            ? "Se salvează..."
            : mode === "create"
              ? "Creează produs"
              : "Salvează"}
        </PrimaryButton>
      </StickyActionBar>
    </form>
  );
}
