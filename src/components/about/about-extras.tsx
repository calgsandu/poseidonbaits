import Image from "next/image";
import type { AboutPhoto, TimelineEntry } from "@/lib/about-page";

export function PhotoFrame({
  photo,
  sizes,
  className = "",
}: {
  photo: AboutPhoto;
  sizes: string;
  className?: string;
}) {
  return (
    <figure className={className}>
      <Image
        src={photo.url}
        alt={photo.caption || "Echipa Poseidon Baits"}
        width={photo.width}
        height={photo.height}
        sizes={sizes}
        className="h-auto w-full rounded-2xl"
      />
      {photo.caption && (
        <figcaption className="mt-2 text-[15px] text-[var(--color-text-muted)]">
          {photo.caption}
        </figcaption>
      )}
    </figure>
  );
}

/** Columns instead of a grid: portrait and landscape photos stay uncropped. */
export function PhotoFrames({ photos }: { photos: AboutPhoto[] }) {
  if (photos.length === 0) return null;
  return (
    <div className="mt-10 gap-5 sm:columns-2 lg:columns-3">
      {photos.map((photo, i) => (
        <PhotoFrame
          key={`${photo.url}-${i}`}
          photo={photo}
          sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
          className="mb-5 break-inside-avoid"
        />
      ))}
    </div>
  );
}

/** The years of the shop, newest wherever the admin put it. */
export function Timeline({
  title,
  entries,
}: {
  title: string;
  entries: TimelineEntry[];
}) {
  if (entries.length === 0) return null;
  return (
    <section className="mx-auto mt-10 max-w-7xl sm:mt-16 px-4 lg:mt-24 lg:px-6">
      {title && <h2 className="section-title mb-6 lg:mb-8">{title}</h2>}
      <ol className="border-t border-[var(--color-line)]">
        {entries.map((entry, i) => (
          <li
            key={i}
            className="grid gap-x-8 gap-y-1.5 border-b border-[var(--color-line)] py-4 sm:py-6 sm:grid-cols-[8rem_1fr] lg:py-8"
          >
            <p className="font-display h-fit w-fit text-2xl sm:text-4xl leading-none">
              {entry.year}
            </p>
            <div>
              {entry.title && (
                <h3 className="mb-1.5 text-[17px] font-bold leading-snug sm:text-xl">{entry.title}</h3>
              )}
              {entry.text && (
                <p className="max-w-2xl whitespace-pre-line text-[15px] sm:text-[17px] leading-relaxed text-[var(--color-primary)]/80">
                  {entry.text}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
