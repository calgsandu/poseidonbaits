"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import slugify from "slugify";
import { FieldLabel, inputClass } from "@/components/admin/ui";
import {
  createBlogPost,
  deleteBlogPost,
  updateBlogPost,
} from "@/actions/blog";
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
    content: initialValues.content ?? "",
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
    <form onSubmit={onSubmit} className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-5 lg:col-span-2">
        <div>
          <FieldLabel htmlFor="title">Titlu</FieldLabel>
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
          {fieldErrors.title?.[0] && (
            <p className="mt-1 text-xs text-rose-600">{fieldErrors.title[0]}</p>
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
          <FieldLabel htmlFor="excerpt">Rezumat</FieldLabel>
          <textarea
            id="excerpt"
            rows={2}
            className={inputClass}
            value={values.excerpt ?? ""}
            onChange={(e) => setField("excerpt", e.target.value)}
          />
        </div>

        <div>
          <FieldLabel htmlFor="content">Conținut (markdown / HTML)</FieldLabel>
          <textarea
            id="content"
            rows={14}
            className={`${inputClass} font-mono text-sm`}
            value={values.content}
            onChange={(e) => setField("content", e.target.value)}
          />
          {fieldErrors.content?.[0] && (
            <p className="mt-1 text-xs text-rose-600">
              {fieldErrors.content[0]}
            </p>
          )}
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
          <FieldLabel htmlFor="status">Status</FieldLabel>
          <select
            id="status"
            className={inputClass}
            value={values.status}
            onChange={(e) =>
              setField("status", e.target.value as BlogPostFormInput["status"])
            }
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <FieldLabel htmlFor="coverImageUrl">Imagine copertă (URL)</FieldLabel>
          <input
            id="coverImageUrl"
            className={inputClass}
            value={values.coverImageUrl ?? ""}
            onChange={(e) => setField("coverImageUrl", e.target.value)}
            placeholder="https://res.cloudinary.com/..."
          />
          {values.coverImageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={values.coverImageUrl}
              alt=""
              className="mt-3 aspect-video w-full rounded-xl object-cover"
            />
          )}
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
                ? "Publică"
                : "Salvează"}
          </button>
          {mode === "edit" && (
            <button
              type="button"
              onClick={onDelete}
              disabled={deleting}
              className="h-11 rounded-full border border-rose-200 bg-white text-sm font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-60"
            >
              {deleting ? "Se șterge..." : "Șterge articol"}
            </button>
          )}
        </div>
      </aside>
    </form>
  );
}
