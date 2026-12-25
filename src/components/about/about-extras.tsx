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
        className="h-auto w-full rounded-2xl bg-white p-1.5 shadow-md ring-2 ring-[var(--color-secondary)]"
      />
      {photo.caption && (
        <figcaption className="mt-2 text-center text-sm text-[var(--color-text-muted)]">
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
    <div className="mt-8 gap-4 sm:columns-2">
      {photos.map((photo, i) => (
        <PhotoFrame
          key={`${photo.url}-${i}`}
          photo={photo}
          sizes="(min-width: 896px) 424px, (min-width: 640px) 50vw, 100vw"
          className="mb-4 break-inside-avoid"
        />
      ))}
    </div>
  );
}

/** A line with numbered points: cards alternate sides, or stack on phones. */
export function Timeline({
  title,
  entries,
}: {
  title: string;
  entries: TimelineEntry[];
}) {
  if (entries.length === 0) return null;
  return (
    <section className="mt-14">
      {title && (
        <h2 className="text-center font-display text-3xl uppercase leading-none tracking-wide sm:text-4xl">
          {title}
        </h2>
      )}
      <ol className="relative mt-8 space-y-6 before:absolute before:inset-y-2 before:left-5 before:w-0.5 before:-translate-x-1/2 before:bg-[var(--color-secondary)] md:space-y-2 md:before:left-1/2">
        {entries.map((entry, i) => (
          <li
            key={i}
            className="group relative pl-14 md:w-1/2 md:pl-0 md:pr-12 md:even:ml-auto md:even:pl-12 md:even:pr-0"
          >
            <span
              aria-hidden
              className="absolute left-0 top-4 flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-primary)] font-display text-lg text-white ring-4 ring-[var(--color-surface)] md:left-auto md:right-0 md:translate-x-1/2 md:group-even:left-0 md:group-even:right-auto md:group-even:-translate-x-1/2"
            >
              {String(i + 1).padStart(2, "0")}
            </span>
            <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 md:group-odd:text-right">
              <p className="font-display text-2xl leading-none tracking-wide text-[var(--color-primary-light)]">
                {entry.year}
              </p>
              <h3 className="mt-1.5 text-lg font-bold leading-snug">
                {entry.title}
              </h3>
              {entry.text && (
                <p className="mt-1.5 whitespace-pre-line text-sm leading-6 text-[var(--color-text-muted)]">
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
