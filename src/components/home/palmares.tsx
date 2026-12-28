"use client";

import Image from "next/image";
import { useState } from "react";
import { SectionHead } from "@/components/ui/section-head";
import type { AboutPhoto, TimelineEntry } from "@/lib/about-page";

/** "Locul 1, Cupa Sportex": the place as a tag. A win on one sector keeps saying so. */
function ResultLine({ line }: { line: string }) {
  const place = /^(Locul \d[^,]*(?:, sector [^,]+)?),\s*(.+)$/.exec(line);
  if (!place) return <li>{line}</li>;
  return (
    <li className="flex items-baseline gap-2.5">
      <span className="shrink-0 rounded-full bg-[var(--color-primary)] px-2.5 py-0.5 text-xs font-bold text-white sm:text-[13px]">
        {place[1]}
      </span>
      <span>{place[2]}</span>
    </li>
  );
}

/**
 * The "Despre noi" timeline: pick a year, see what happened. Every word and
 * photo comes from the admin; nothing is written here.
 */
export function Palmares({
  timeline,
  cover,
}: {
  timeline: TimelineEntry[];
  /** For the years without a photo of their own. */
  cover?: AboutPhoto;
}) {
  // Opens on a year with a photo, then on the one with the most results.
  const [selected, setSelected] = useState(() => {
    const scores = timeline.map(
      (entry) => entry.text.split("\n").length + (entry.photoUrl ? 1000 : 0),
    );
    return scores.lastIndexOf(Math.max(...scores));
  });
  if (timeline.length === 0) return null;

  const hasPhotos = Boolean(cover) || timeline.some((entry) => entry.photoUrl);
  const current = timeline[selected];
  const photo = current.photoUrl ?? cover?.url;

  return (
    <section className="mx-auto max-w-7xl px-4 pt-10 sm:pt-14 lg:px-6 lg:pt-20">
      <SectionHead title="Povestea noastră" href="/despre-noi" action="Citește tot" />
      <div
        className={`grid overflow-hidden rounded-2xl bg-[var(--color-surface)] ${hasPhotos ? "lg:min-h-[28rem] lg:grid-cols-2" : ""}`}
      >
        <div className="flex min-w-0 flex-col p-4 sm:p-8 lg:p-10">
          {/* Every year sits in the same cell, so the card keeps its height. */}
          <div className="my-auto grid" aria-live="polite">
            {timeline.map((entry, i) => (
              <div
                key={i}
                className={`col-start-1 row-start-1 transition-[opacity,translate] duration-300 ease-out motion-reduce:transition-none ${
                  hasPhotos ? "" : "sm:flex sm:items-center sm:gap-10 lg:gap-16"
                } ${i === selected ? "" : "invisible translate-y-3 opacity-0"}`}
              >
                <p
                  className={`font-display shrink-0 text-[5.5rem] leading-[0.8] tracking-tight sm:text-[9rem] ${
                    hasPhotos ? "lg:text-[11rem]" : "lg:text-[14rem]"
                  }`}
                >
                  {entry.year}
                </p>
                <div className={`mt-4 space-y-3 sm:space-y-4 ${hasPhotos ? "sm:mt-6" : "sm:mt-0"}`}>
                  {entry.title && (
                    <h3 className="font-display text-2xl uppercase leading-none tracking-[0.025em] sm:text-4xl">
                      {entry.title}
                    </h3>
                  )}
                  {entry.text && (
                    <ul className="max-w-xl space-y-1.5 text-sm leading-relaxed sm:space-y-2.5 sm:text-[17px]">
                      {entry.text.split("\n").map((line, n) => (
                        <ResultLine key={n} line={line} />
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            ))}
          </div>

          <fieldset className="-mx-4 overflow-x-auto px-4 pt-5 sm:-mx-2 sm:px-2 sm:pt-8">
            <legend className="sr-only">Alege anul</legend>
            <div className="relative flex min-w-max justify-between before:absolute before:inset-x-3 before:bottom-[9px] before:h-0.5 before:bg-[#a9bfd0]">
              {timeline.map((entry, i) => (
                <label
                  key={i}
                  className="group relative flex min-h-12 cursor-pointer flex-col items-center justify-end gap-2 rounded-lg px-1 pb-1 sm:px-1.5 text-[var(--color-text-muted)] hover:text-[var(--color-primary)] has-[:checked]:text-[var(--color-primary)] has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-[var(--color-primary-light)]"
                >
                  <input
                    type="radio"
                    name="palmares-year"
                    checked={i === selected}
                    onChange={() => setSelected(i)}
                    className="sr-only"
                  />
                  <span className="font-display text-lg leading-none sm:text-xl">{entry.year}</span>
                  <span className="h-3 w-3 rounded-full border-2 border-[#a9bfd0] bg-white transition group-hover:border-[var(--color-primary)] group-has-[:checked]:scale-125 group-has-[:checked]:border-[var(--color-primary)] group-has-[:checked]:bg-[var(--color-primary)]" />
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        {/* Last, so the years stay in place when one of them has no photo. */}
        {photo && (
          <div className="relative aspect-[3/2] lg:aspect-auto lg:min-h-[28rem]">
            <Image
              key={photo}
              src={photo}
              alt={current.photoUrl ? `${current.year} ${current.title}`.trim() : (cover?.caption ?? "")}
              fill
              sizes="(min-width: 1024px) 616px, 100vw"
              className="object-cover"
            />
          </div>
        )}
      </div>
    </section>
  );
}
