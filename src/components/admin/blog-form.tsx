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
import { Select } from "@/components/ui/select";
import { ImageUploader } from "@/components/admin/image-uploader";
import { RichTextEditor } from "@/components/admin/rich-text-editor";
import {
  createBlogPost,
  deleteBlogPost,
  updateBlogPost,
} from "@/actions/blog";
import { blogToRichHtml } from "@/lib/rich-text";
import type { BlogPostFormInput } from "@/lib/validations/admin";

type Props = {
  mode: "create" | "edit";
  id?: string;
  initialValues: Partial<BlogPostFormInput>;
};

function makeSlug(value: string) {
  return slugify(value, { lower: true, strict: true, locale: "ro" });
}

const STATUS_OPTIONS: { value: "draft" | "published" | "archived"; label: string }[] = [
  { value: "draft", label: "Ciornă" },
  { value: "published", label: "Publicat" },
  { value: "archived", label: "Arhivat" },
];

export function BlogPostForm({ mode, id, initialValues }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<string, string[]>>
  >({});

  const [values, setValues] = useState<BlogPostFormInput>({
    title: initialValues.title ?? "",
    slug: initialValues.slug ?? "",
    excerpt: initialValues.excerpt ?? "",
    content: blogToRichHtml(initialValues.content),
    coverImageUrl: initialValues.coverImageUrl ?? "",
    status: initialValues.status ?? "draft",
    seoTitle: initialValues.seoTitle ?? "",
    seoDescription: initialValues.seoDescription ?? "",
  });

  function setField<K extends keyof BlogPostFormInput>(
    key: K,
    value: BlogPostFormInput[K],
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
          ? await createBlogPost(values)
          : await updateBlogPost(id!, values);
      if (!result.ok) {
        setError(result.message);
        setFieldErrors(result.fieldErrors ?? {});
        return;
      }
      router.push("/admin/blog");
      router.refresh();
    });
  }

  async function onDelete() {
    if (!id) return;
    if (!confirm("Sigur ștergi acest articol?")) return;
    setDeleting(true);
    const result = await deleteBlogPost(id);
    setDeleting(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    router.push("/admin/blog");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <FormSection title="Conținut">
            <Field
              label="Titlu"
              htmlFor="title"
              required
              error={fieldErrors.title?.[0]}
            >
              <input
                id="title"
                className={inputClass}
                value={values.title}
                onChange={(e) => {
                  const v = e.target.value;
                  setField("title", v);
                  if (!initialValues.slug) setField("slug", makeSlug(v));
                }}
              />
            </Field>

            <Field
              label="Adresa paginii"
              htmlFor="slug"
              hint="Se face singură din titlu."
              helper={`/blog/${values.slug || "titlu-articol"}`}
              error={fieldErrors.slug?.[0]}
            >
              <input
                id="slug"
                className={inputClass}
                value={values.slug}
                onChange={(e) => setField("slug", makeSlug(e.target.value))}
              />
            </Field>

            <Field
              label="Rezumat"
              htmlFor="excerpt"
              hint="Apare în lista de articole și în meta description."
            >
              <textarea
                id="excerpt"
                rows={2}
                className={inputClass}
                value={values.excerpt ?? ""}
                onChange={(e) => setField("excerpt", e.target.value)}
              />
            </Field>

            <Field label="Conținut" error={fieldErrors.content?.[0]}>
              <RichTextEditor
                label="Conținut"
                value={values.content}
                onChange={(html) => setField("content", html)}
                minHeight="20rem"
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
          <FormSection title="Publicare">
            <Field label="Stare" htmlFor="status">
              <Select
                id="status"
                value={values.status}
                onChange={(e) =>
                  setField(
                    "status",
                    e.target.value as BlogPostFormInput["status"],
                  )
                }
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </Select>
            </Field>
          </FormSection>

          <FormSection title="Imagine copertă">
            <ImageUploader
              value={values.coverImageUrl ?? ""}
              folder="blog"
              aspect="video"
              onUploaded={(r) => setField("coverImageUrl", r.url)}
              onClear={() => setField("coverImageUrl", "")}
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
            {deleting ? "Se șterge..." : "Șterge articol"}
          </DangerButton>
        )}
        <PrimaryButton type="submit" disabled={pending}>
          {pending
            ? "Se salvează..."
            : mode === "create"
              ? "Publică"
              : "Salvează"}
        </PrimaryButton>
      </StickyActionBar>
    </form>
  );
}
