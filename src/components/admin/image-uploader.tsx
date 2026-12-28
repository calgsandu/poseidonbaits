"use client";

import { ImageIcon, Loader2, UploadCloud, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import cloudinaryLoader from "@/lib/cloudinary-loader";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

type UploadResult = {
  url: string;
  publicId: string;
  width?: number;
  height?: number;
};

type Props = {
  value?: string;
  folder?: "categories" | "blog" | "gallery" | "products" | "general";
  aspect?: "square" | "video" | "auto";
  onUploaded?: (result: UploadResult) => void;
  onClear?: () => void;
  helperText?: string;
};

function validateFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return "Format invalid. Acceptăm JPG, PNG sau WEBP.";
  }
  if (file.size > MAX_IMAGE_SIZE) {
    return "Imaginea trebuie să fie mai mică de 5MB.";
  }
  return null;
}

export function ImageUploader({
  value,
  folder = "general",
  aspect = "square",
  onUploaded,
  onClear,
  helperText,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (localPreview) URL.revokeObjectURL(localPreview);
    };
  }, [localPreview]);

  // paste from clipboard
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    function onPaste(e: ClipboardEvent) {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.kind === "file") {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();
            void uploadFile(file);
            return;
          }
        }
      }
    }
    el.addEventListener("paste", onPaste);
    return () => el.removeEventListener("paste", onPaste);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function uploadFile(file: File) {
    const err = validateFile(file);
    if (err) {
      setError(err);
      return;
    }

    if (localPreview) URL.revokeObjectURL(localPreview);
    const preview = URL.createObjectURL(file);
    setLocalPreview(preview);
    setError(null);
    setUploading(true);

    const formData = new FormData();
    formData.append("image", file);
    formData.append("folder", folder);

    try {
      const response = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const payload = (await response.json()) as Partial<UploadResult> & {
        message?: string;
      };
      if (!response.ok || !payload.url || !payload.publicId) {
        throw new Error(payload.message ?? "Upload-ul a eșuat.");
      }
      onUploaded?.({
        url: payload.url,
        publicId: payload.publicId,
        width: payload.width,
        height: payload.height,
      });
    } catch (uploadError) {
      setError(
        uploadError instanceof Error ? uploadError.message : "Upload-ul a eșuat.",
      );
    } finally {
      setUploading(false);
    }
  }

  function handleFiles(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    void uploadFile(file);
  }

  const previewUrl = localPreview ?? value ?? "";
  const aspectClass =
    aspect === "video"
      ? "aspect-video"
      : aspect === "auto"
        ? ""
        : "aspect-square";

  return (
    <div ref={wrapperRef} tabIndex={-1}>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragEnter={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragOver={(e) => e.preventDefault()}
        onDragLeave={(e) => {
          e.preventDefault();
          setDragging(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        disabled={uploading}
        className={`group relative flex w-full flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed p-3 text-center transition ${
          dragging
            ? "border-[var(--color-primary-light)] bg-sky-50"
            : "border-[var(--color-primary-light)]/40 bg-[var(--color-surface)] hover:border-[var(--color-primary-light)] hover:bg-white"
        } disabled:cursor-wait disabled:opacity-70`}
      >
        <span
          className={`flex w-full max-w-56 items-center justify-center overflow-hidden rounded-xl bg-white ring-1 ring-[var(--color-primary)]/10 ${aspectClass}`}
        >
          {previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={cloudinaryLoader({ src: previewUrl, width: 480 })}
              alt=""
              loading="lazy"
              decoding="async"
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
            ? "Se încarcă..."
            : previewUrl
              ? "Schimbă imaginea"
              : "Trage, lipește sau apasă"}
        </span>
        <span className="text-[14px] text-[var(--color-text-muted)]">
          {helperText ?? "JPG, PNG sau WEBP, maxim 5MB"}
        </span>
        {previewUrl && onClear && !uploading && (
          <span
            role="button"
            tabIndex={0}
            aria-label="Șterge imaginea"
            onClick={(e) => {
              e.stopPropagation();
              if (localPreview) URL.revokeObjectURL(localPreview);
              setLocalPreview(null);
              onClear();
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                e.stopPropagation();
                if (localPreview) URL.revokeObjectURL(localPreview);
                setLocalPreview(null);
                onClear();
              }
            }}
            className="absolute right-3 top-3 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white text-rose-600 shadow ring-1 ring-[var(--color-primary)]/10 transition hover:bg-rose-50"
          >
            <X className="h-4 w-4" />
          </span>
        )}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.currentTarget.value = "";
        }}
      />
      {error && <p className="mt-2 text-[14px] text-rose-600">{error}</p>}
    </div>
  );
}
