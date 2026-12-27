"use client";

import { ImageIcon, Loader2, UploadCloud } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FieldLabel } from "@/components/admin/ui";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

type PrimaryImage = {
  url: string;
  altText: string | null;
};

type Props = {
  productId: string;
  primaryImage: PrimaryImage | null;
};

export function ProductImageUploader({ productId, primaryImage }: Props) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(primaryImage?.url ?? "");
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [removeBackground, setRemoveBackground] = useState(true);

  useEffect(() => {
    setPreviewUrl(primaryImage?.url ?? "");
  }, [primaryImage?.url]);

  useEffect(() => {
    return () => {
      if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
    };
  }, [localPreviewUrl]);

  function validateFile(file: File) {
    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      return "Format invalid. Acceptăm JPG, PNG sau WEBP.";
    }
    if (file.size > MAX_IMAGE_SIZE) {
      return "Imaginea trebuie să fie mai mică de 5MB.";
    }
    return null;
  }

  async function uploadFile(file: File) {
    const validationError = validateFile(file);
    if (validationError) {
      setError(validationError);
      setMessage(null);
      return;
    }

    if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
    const nextLocalPreview = URL.createObjectURL(file);
    setLocalPreviewUrl(nextLocalPreview);
    setPreviewUrl(nextLocalPreview);
    setUploading(true);
    setError(null);
    setMessage(null);

    const formData = new FormData();
    formData.append("image", file);
    formData.append("removeBackground", String(removeBackground));

    try {
      const response = await fetch(`/api/admin/products/${productId}/image`, {
        method: "POST",
        body: formData,
      });
      const payload = (await response.json()) as {
        message?: string;
        image?: { url: string };
      };

      if (!response.ok || !payload.image?.url) {
        throw new Error(payload.message ?? "Upload-ul a eșuat.");
      }

      setPreviewUrl(payload.image.url);
      setMessage("Imagine actualizată.");
      router.refresh();
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Upload-ul a eșuat.",
      );
      setPreviewUrl(primaryImage?.url ?? "");
    } finally {
      setUploading(false);
    }
  }

  function handleFiles(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    void uploadFile(file);
  }

  return (
    <div>
      <FieldLabel>Imagine principală</FieldLabel>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragEnter={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={(event) => {
          event.preventDefault();
          setDragging(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          handleFiles(event.dataTransfer.files);
        }}
        disabled={uploading}
        className={`group flex w-full flex-col items-center justify-center gap-3 rounded-2xl border border-dashed p-3 text-center transition ${
          dragging
            ? "border-[var(--color-primary-light)] bg-sky-50"
            : "border-black/15 bg-[var(--color-surface)]/60 hover:border-[var(--color-primary-light)] hover:bg-white"
        } disabled:cursor-wait disabled:opacity-70`}
      >
        <span className="flex aspect-square w-full max-w-56 items-center justify-center overflow-hidden rounded-xl bg-white ring-1 ring-black/5">
          {previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewUrl}
              alt={primaryImage?.altText ?? "Imagine produs"}
              className="h-full w-full object-contain"
            />
          ) : (
            <ImageIcon className="h-10 w-10 text-[var(--color-text-muted)]" />
          )}
        </span>
        <span className="flex items-center gap-2 text-[15px] font-semibold text-[var(--color-primary)]">
          {uploading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <UploadCloud className="h-4 w-4" />
          )}
          {uploading
            ? removeBackground
              ? "Se elimină fundalul..."
              : "Se încarcă..."
            : "Trage imaginea aici sau apasă"}
        </span>
        <span className="text-[14px] text-[var(--color-text-muted)]">
          JPG, PNG sau WEBP, maxim 5MB
        </span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(event) => {
          handleFiles(event.target.files);
          event.currentTarget.value = "";
        }}
      />
      <label className="mt-2 flex cursor-pointer items-center gap-2 text-[14px] font-medium text-[var(--color-text-muted)]">
        <input
          type="checkbox"
          checked={removeBackground}
          disabled={uploading}
          onChange={(event) => setRemoveBackground(event.target.checked)}
          className="h-3.5 w-3.5 accent-[var(--color-primary)]"
        />
        Elimină fundalul automat (AI)
      </label>
      {message && <p className="mt-2 text-[14px] text-emerald-700">{message}</p>}
      {error && <p className="mt-2 text-[14px] text-rose-600">{error}</p>}
    </div>
  );
}
