import Image from "next/image";
import { Wave } from "@/components/ui/wave";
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

/** The years go down along a fishing line: the first near the surface, the last at the bottom. */
export function Timeline({
  title,
  entries,
}: {
  title: string;
  entries: TimelineEntry[];
}) {
  if (entries.length === 0) return null;
  return (
    <section className="on-water relative mt-20 bg-gradient-to-b from-[var(--water-top)] via-[var(--water-mid)] to-[var(--water-bed)] pb-16 pt-14 text-white lg:mt-32 lg:pb-20 lg:pt-20">
      <Wave className="absolute inset-x-0 -top-7 h-8 text-[var(--water-top)] lg:-top-10 lg:h-11" />
      <div className="mx-auto max-w-5xl px-4 lg:px-6">
        {title && <h2 className="section-title">{title}</h2>}
        <ol className="relative mt-10 grid gap-10 border-l-2 border-white/35 pl-7 sm:ml-[8.5rem] sm:gap-12 sm:pl-12 lg:ml-[13rem]">
          {entries.map((entry, i) => (
            <li key={i} className="relative">
              <span
                aria-hidden
                className="absolute -left-[calc(1.75rem+9px)] top-2 h-4 w-4 rounded-full bg-[var(--color-neon)] sm:-left-[calc(3rem+9px)] sm:top-3"
              />
              <p className="font-display text-5xl leading-none text-[var(--color-secondary)] sm:absolute sm:right-[calc(100%+4.75rem)] sm:top-0 lg:text-6xl">
                {entry.year}
              </p>
              <h3 className="mt-2 text-xl font-bold leading-snug sm:mt-0 sm:text-2xl">
                {entry.title}
              </h3>
              {entry.text && (
                <p className="mt-1.5 max-w-xl whitespace-pre-line text-[17px] leading-relaxed text-white/85">
                  {entry.text}
                </p>
              )}
            </li>
          ))}
        </ol>
      </div>
      <Wave className="absolute inset-x-0 -bottom-px h-7 text-white lg:h-10" />
    </section>
  );
}
