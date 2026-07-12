"use client";

import {
  GripVertical,
  ImageIcon,
  Loader2,
  Star,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FieldLabel } from "@/components/admin/ui";
import {
  ProductImageRuleEditor,
  type ProductImageOptionType,
  type ProductImageOptionValue,
} from "@/components/admin/product-image-rule-editor";

export type { ProductImageOptionType } from "@/components/admin/product-image-rule-editor";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);
const MAX_IMAGES = 10;

export type ProductImage = {
  id: string;
  url: string;
  publicId: string;
  altText: string | null;
  sortOrder: number;
  isPrimary: boolean;
  optionValues: ProductImageOptionValue[];
};

type Props = {
  productId: string;
  initialImages: ProductImage[];
  optionTypes: ProductImageOptionType[];
};

function preserveOptionValues(
  next: ProductImage[],
  current: ProductImage[],
): ProductImage[] {
  return next.map((image) => ({
    ...image,
    optionValues:
      image.optionValues ??
      current.find((candidate) => candidate.id === image.id)?.optionValues ??
      [],
  }));
}

export function ProductImagesManager({
  productId,
  initialImages,
  optionTypes,
}: Props) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [images, setImages] = useState<ProductImage[]>(initialImages);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const [removeBackground, setRemoveBackground] = useState(true);

  useEffect(() => {
    setImages(initialImages);
  }, [initialImages]);

  function validate(file: File): string | null {
    if (!ALLOWED_IMAGE_TYPES.has(file.type))
      return "Format invalid. Acceptăm JPG, PNG sau WEBP.";
    if (file.size > MAX_IMAGE_SIZE)
      return "Imaginea trebuie să fie mai mică de 5MB.";
    return null;
  }

  async function uploadFile(file: File) {
    if (images.length >= MAX_IMAGES) {
      setError(`Maxim ${MAX_IMAGES} imagini per produs.`);
      return;
    }
    const validationError = validate(file);
    if (validationError) {
      setError(validationError);
      return;
    }
    setUploading(true);
    setError(null);
    setMessage(null);

    const formData = new FormData();
    formData.append("image", file);
    formData.append("removeBackground", String(removeBackground));

    try {
      const response = await fetch(`/api/admin/products/${productId}/images`, {
        method: "POST",
        body: formData,
      });
      const payload = (await response.json()) as {
        image?: ProductImage;
        message?: string;
      };
      if (!response.ok || !payload.image) {
        throw new Error(payload.message ?? "Upload-ul a eșuat.");
      }
      setImages((prev) => [
        ...prev,
        { ...payload.image!, optionValues: payload.image!.optionValues ?? [] },
      ]);
      setMessage("Imagine adăugată.");
      router.refresh();
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Upload-ul a eșuat.",
      );
    } finally {
      setUploading(false);
    }
  }

  async function deleteImage(imageId: string) {
    if (!confirm("Ștergi această imagine?")) return;
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const response = await fetch(
        `/api/admin/products/${productId}/images/${imageId}`,
        { method: "DELETE" },
      );
      const payload = (await response.json()) as {
        images?: ProductImage[];
        message?: string;
      };
      if (!response.ok) throw new Error(payload.message ?? "Eroare la ștergere.");
      setImages((current) => preserveOptionValues(payload.images ?? [], current));
      setMessage("Imagine ștearsă.");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Eroare la ștergere.");
    } finally {
      setBusy(false);
    }
  }

  async function persistOrder(next: ProductImage[]) {
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const response = await fetch(`/api/admin/products/${productId}/images`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          order: next.map((img, idx) => ({
            id: img.id,
            sortOrder: idx,
            isPrimary: img.isPrimary,
          })),
        }),
      });
      const payload = (await response.json()) as {
        images?: ProductImage[];
        message?: string;
      };
      if (!response.ok) throw new Error(payload.message ?? "Eroare la salvare.");
      setImages((current) =>
        preserveOptionValues(payload.images ?? next, current),
      );
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Eroare la salvare.");
      setImages(initialImages);
    } finally {
      setBusy(false);
    }
  }

  function setPrimary(imageId: string) {
    const next = images.map((img) => ({
      ...img,
      isPrimary: img.id === imageId,
    }));
    setImages(next);
    void persistOrder(next);
  }

  function moveImage(from: number, to: number) {
    if (from === to || to < 0 || to >= images.length) return;
    const next = [...images];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    const reindexed = next.map((img, idx) => ({ ...img, sortOrder: idx }));
    setImages(reindexed);
    void persistOrder(reindexed);
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void uploadFile(file);
  }

  function onPickFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) void uploadFile(file);
    e.target.value = "";
  }

  function onItemDragStart(id: string) {
    setDragId(id);
  }

  function onItemDragOver(e: React.DragEvent, overId: string) {
    if (!dragId || dragId === overId) return;
    e.preventDefault();
  }

  function onItemDrop(overId: string) {
    if (!dragId || dragId === overId) {
      setDragId(null);
      return;
    }
    const fromIdx = images.findIndex((i) => i.id === dragId);
    const toIdx = images.findIndex((i) => i.id === overId);
    setDragId(null);
    if (fromIdx === -1 || toIdx === -1) return;
    moveImage(fromIdx, toIdx);
  }

  const canUpload = images.length < MAX_IMAGES && !uploading;

  function updateImageRule(
    imageId: string,
    optionValues: ProductImageOptionValue[],
  ) {
    setImages((current) =>
      current.map((image) =>
        image.id === imageId ? { ...image, optionValues } : image,
      ),
    );
    router.refresh();
  }

  return (
    <section className="rounded-2xl border border-black/10 bg-white p-5">
      <FieldLabel>Imagini ({images.length}/{MAX_IMAGES})</FieldLabel>

      <div className="mt-3 grid gap-3">
        {images.map((img, idx) => (
          <div
            key={img.id}
            draggable={!busy}
            onDragStart={() => onItemDragStart(img.id)}
            onDragOver={(e) => onItemDragOver(e, img.id)}
            onDrop={() => onItemDrop(img.id)}
            className={`overflow-hidden rounded-xl border bg-white ${
              dragId === img.id ? "opacity-50" : ""
            } ${img.isPrimary ? "border-[var(--color-primary)] ring-1 ring-[var(--color-primary)]/30" : "border-black/10"}`}
          >
            <div className="flex items-center gap-3 p-2">
            <button
              type="button"
              aria-label="Trage pentru reordonare"
              className="cursor-grab text-[var(--color-text-muted)] active:cursor-grabbing"
            >
              <GripVertical className="h-4 w-4" />
            </button>
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-[var(--color-surface)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img.url}
                alt={img.altText ?? ""}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="text-xs font-semibold text-[var(--color-primary)]">
                Poziție {idx + 1}
              </span>
              {img.isPrimary && (
                <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-primary)]">
                  Principală
                </span>
              )}
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => moveImage(idx, idx - 1)}
                disabled={busy || idx === 0}
                aria-label="Mută în sus"
                className="rounded-md px-2 py-1 text-xs font-semibold text-[var(--color-text-muted)] hover:bg-[var(--color-surface)] disabled:cursor-not-allowed disabled:opacity-40"
              >
                ↑
              </button>
              <button
                type="button"
                onClick={() => moveImage(idx, idx + 1)}
                disabled={busy || idx === images.length - 1}
                aria-label="Mută în jos"
                className="rounded-md px-2 py-1 text-xs font-semibold text-[var(--color-text-muted)] hover:bg-[var(--color-surface)] disabled:cursor-not-allowed disabled:opacity-40"
              >
                ↓
              </button>
              <button
                type="button"
                onClick={() => setPrimary(img.id)}
                disabled={busy || img.isPrimary}
                aria-label="Setează ca principală"
                className="rounded-md px-2 py-1 text-[var(--color-text-muted)] hover:bg-[var(--color-surface)] hover:text-amber-500 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Star
                  className={`h-4 w-4 ${img.isPrimary ? "fill-amber-500 text-amber-500" : ""}`}
                />
              </button>
              <button
                type="button"
                onClick={() => deleteImage(img.id)}
                disabled={busy}
                aria-label="Șterge imaginea"
                className="rounded-md px-2 py-1 text-[var(--color-text-muted)] hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            </div>
            <ProductImageRuleEditor
              productId={productId}
              imageId={img.id}
              optionValues={img.optionValues}
              optionTypes={optionTypes}
              disabled={busy}
              onSaved={(optionValues) =>
                updateImageRule(img.id, optionValues)
              }
            />
          </div>
        ))}
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (canUpload) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={canUpload ? onDrop : undefined}
        className={`mt-4 flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-6 text-center text-xs ${
          dragging
            ? "border-[var(--color-primary)] bg-[var(--color-surface)]"
            : "border-black/15 bg-white"
        } ${canUpload ? "" : "opacity-50"}`}
      >
        {images.length === 0 ? (
          <ImageIcon className="h-6 w-6 text-[var(--color-text-muted)]" />
        ) : (
          <UploadCloud className="h-6 w-6 text-[var(--color-text-muted)]" />
        )}
        <p className="text-[var(--color-text-muted)]">
          Trage o imagine aici sau
        </p>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={!canUpload}
          className="motion-press inline-flex items-center gap-2 rounded-full bg-[var(--color-primary)] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {uploading ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />{" "}
              {removeBackground ? "Se elimină fundalul..." : "Se încarcă..."}
            </>
          ) : (
            <>
              <UploadCloud className="h-3.5 w-3.5" /> Adaugă imagine
            </>
          )}
        </button>
        <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-[var(--color-text-muted)]">
          <input
            type="checkbox"
            checked={removeBackground}
            disabled={uploading}
            onChange={(e) => setRemoveBackground(e.target.checked)}
            className="h-3.5 w-3.5 accent-[var(--color-primary)]"
          />
          Elimină fundalul automat (AI)
        </label>
        <p className="text-[10px] text-[var(--color-text-muted)]">
          JPG, PNG sau WEBP. Max 5MB.
        </p>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          hidden
          onChange={onPickFile}
        />
      </div>

      {error && (
        <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
          {error}
        </p>
      )}
      {message && !error && (
        <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
          {message}
        </p>
      )}
    </section>
  );
}
