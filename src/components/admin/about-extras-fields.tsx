"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { ImageUploader } from "@/components/admin/image-uploader";
import { Field, FormSection, inputClass } from "@/components/admin/ui";
import type { AboutExtras } from "@/lib/about-page";
import cloudinaryLoader from "@/lib/cloudinary-loader";

export function move<T>(list: T[], from: number, to: number): T[] {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

export function RowButtons({
  name,
  index,
  count,
  onMove,
  onRemove,
}: {
  name: string;
  index: number;
  count: number;
  onMove: (to: number) => void;
  onRemove: () => void;
}) {
  const className =
    "inline-flex h-9 w-9 items-center justify-center rounded-lg text-[var(--color-primary)] transition hover:bg-[var(--color-surface)] disabled:opacity-30";
  return (
    <div className="flex shrink-0">
      <button
        type="button"
        aria-label={`Mută mai sus: ${name}`}
        disabled={index === 0}
        onClick={() => onMove(index - 1)}
        className={className}
      >
        <ArrowUp className="h-4 w-4" />
      </button>
      <button
        type="button"
        aria-label={`Mută mai jos: ${name}`}
        disabled={index === count - 1}
        onClick={() => onMove(index + 1)}
        className={className}
      >
        <ArrowDown className="h-4 w-4" />
      </button>
      <button
        type="button"
        aria-label={`Șterge: ${name}`}
        onClick={onRemove}
        className={`${className} !text-rose-600`}
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}

export function AboutExtrasFields({
  value,
  onChange,
}: {
  value: AboutExtras;
  onChange: (update: (previous: AboutExtras) => AboutExtras) => void;
}) {
  // A new key empties the "add photo" box after each upload.
  const [uploads, setUploads] = useState(0);
  const { photos, timelineTitle, timeline } = value;

  const setPhotos = (
    update: (list: AboutExtras["photos"]) => AboutExtras["photos"],
  ) => onChange((previous) => ({ ...previous, photos: update(previous.photos) }));
  const setTimeline = (
    update: (list: AboutExtras["timeline"]) => AboutExtras["timeline"],
  ) =>
    onChange((previous) => ({
      ...previous,
      timeline: update(previous.timeline),
    }));

  return (
    <>
      <FormSection
        title="Poze"
        description="Prima poză apare lângă text și în „Povestea noastră” de pe prima pagină, la anii fără poza lor. Celelalte apar sub text."
      >
        {photos.map((photo, i) => (
          <div key={i} className="flex flex-wrap items-center gap-3 sm:flex-nowrap">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={cloudinaryLoader({ src: photo.url, width: 320 })}
              alt=""
              loading="lazy"
              decoding="async"
              className="h-20 w-20 shrink-0 rounded-xl object-cover ring-1 ring-[var(--color-primary)]/10"
            />
            <input
              aria-label={`Text sub poza ${i + 1}`}
              placeholder="Text sub poză (opțional)"
              maxLength={200}
              className={inputClass}
              value={photo.caption}
              onChange={(e) => {
                const caption = e.target.value;
                setPhotos((list) =>
                  list.map((p, j) => (j === i ? { ...p, caption } : p)),
                );
              }}
            />
            <RowButtons
              name={`poza ${i + 1}`}
              index={i}
              count={photos.length}
              onMove={(to) => setPhotos((list) => move(list, i, to))}
              onRemove={() => setPhotos((list) => list.filter((_, j) => j !== i))}
            />
          </div>
        ))}
        <ImageUploader
          key={uploads}
          aspect="auto"
          helperText="Adaugă o poză: JPG, PNG sau WEBP, maxim 5MB"
          onUploaded={({ url, width = 1200, height = 900 }) => {
            setPhotos((list) => [...list, { url, width, height, caption: "" }]);
            setUploads((n) => n + 1);
          }}
        />
      </FormSection>

      <FormSection
        title="Cronologie"
        description="Momentele apar aici și în „Povestea noastră” de pe prima pagină, în ordinea de mai jos. Fără momente, secțiunea nu se vede."
      >
        <Field label="Titlul secțiunii" htmlFor="timelineTitle">
          <input
            id="timelineTitle"
            maxLength={100}
            className={inputClass}
            value={timelineTitle}
            onChange={(e) => {
              const title = e.target.value;
              onChange((previous) => ({ ...previous, timelineTitle: title }));
            }}
          />
        </Field>
        {timeline.map((entry, i) => {
          const setEntry = (patch: Partial<typeof entry>) =>
            setTimeline((list) =>
              list.map((e, j) => (j === i ? { ...e, ...patch } : e)),
            );
          return (
            <div
              key={i}
              className="space-y-3 rounded-xl border border-[var(--color-primary)]/10 p-4"
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-lg text-[var(--color-primary)]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <RowButtons
                  name={`momentul ${i + 1}`}
                  index={i}
                  count={timeline.length}
                  onMove={(to) => setTimeline((list) => move(list, i, to))}
                  onRemove={() =>
                    setTimeline((list) => list.filter((_, j) => j !== i))
                  }
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-[8rem_1fr]">
                <Field label="An" htmlFor={`year-${i}`} required>
                  <input
                    id={`year-${i}`}
                    required
                    maxLength={30}
                    className={inputClass}
                    value={entry.year}
                    onChange={(e) => setEntry({ year: e.target.value })}
                  />
                </Field>
                <Field label="Titlu (opțional)" htmlFor={`title-${i}`}>
                  <input
                    id={`title-${i}`}
                    maxLength={150}
                    className={inputClass}
                    value={entry.title}
                    onChange={(e) => setEntry({ title: e.target.value })}
                  />
                </Field>
              </div>
              <Field label="Text" htmlFor={`text-${i}`}>
                <textarea
                  id={`text-${i}`}
                  rows={2}
                  maxLength={1000}
                  className={inputClass}
                  value={entry.text}
                  onChange={(e) => setEntry({ text: e.target.value })}
                />
              </Field>
              <div>
                <p className="mb-2 text-[15px] font-semibold">
                  Poza anului pe prima pagină (opțional)
                </p>
                {entry.photoUrl ? (
                  <div className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={cloudinaryLoader({ src: entry.photoUrl, width: 320 })}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="h-20 w-28 shrink-0 rounded-xl object-cover ring-1 ring-[var(--color-primary)]/10"
                    />
                    <button
                      type="button"
                      onClick={() => setEntry({ photoUrl: undefined })}
                      className="inline-flex h-10 items-center gap-2 rounded-full px-3 text-[15px] font-semibold text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                      Scoate poza
                    </button>
                  </div>
                ) : (
                  <ImageUploader
                    aspect="auto"
                    onUploaded={({ url }) => setEntry({ photoUrl: url })}
                  />
                )}
              </div>
            </div>
          );
        })}
        <button
          type="button"
          onClick={() =>
            setTimeline((list) => [...list, { year: "", title: "", text: "" }])
          }
          className="motion-press inline-flex h-10 items-center gap-2 rounded-full border border-[var(--color-primary)]/20 bg-white px-4 text-[15px] font-semibold text-[var(--color-primary)] hover:bg-[var(--color-surface)]"
        >
          <Plus className="h-4 w-4" />
          Adaugă un moment
        </button>
      </FormSection>
    </>
  );
}
