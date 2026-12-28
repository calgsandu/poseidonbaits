"use client";

import Image from "next/image";
import { useState } from "react";
import { SectionHead } from "@/components/ui/section-head";
import type { TimelineEntry } from "@/lib/about-page";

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

/** The "Despre noi" timeline: pick a year, see what happened. */
export function Palmares({
  timeline,
  photoUrl = "/hero3.webp",
}: {
  timeline: TimelineEntry[];
  photoUrl?: string;
}) {
  // Opens on the year with the most to say.
  const [selected, setSelected] = useState(() =>
    timeline.reduce((best, e, i) => (e.text.length > timeline[best].text.length ? i : best), 0),
  );
  if (timeline.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 pt-10 sm:pt-14 lg:px-6 lg:pt-20">
      <SectionHead title="Povestea noastră" href="/despre-noi" action="Citește tot" />
      <div className="grid overflow-hidden rounded-2xl bg-[var(--color-surface)] lg:grid-cols-2">
        <div className="relative aspect-[2/1] lg:aspect-auto">
          <Image
            src={photoUrl}
            alt="Podium la o competiție de pescuit"
            fill
            sizes="(min-width: 1024px) 616px, 100vw"
            className="object-cover object-[58%_50%]"
          />
        </div>

        <div className="flex min-w-0 flex-col p-4 sm:p-8 lg:p-10">
          {/* The shop's own words, from the "Despre noi" page. */}
          <p className="text-[15px] leading-relaxed sm:text-lg">
            Nu pornim de la promisiuni frumoase, ci de la ce am verificat cu undița în mână.
          </p>

          {/* Every year sits in the same cell, so the card keeps its height. */}
          <div className="mt-5 grid sm:mt-8" aria-live="polite">
            {timeline.map((entry, i) => (
              <div
                key={i}
                className={`col-start-1 row-start-1 transition-[opacity,translate] duration-300 ease-out motion-reduce:transition-none ${
                  i === selected ? "" : "invisible translate-y-3 opacity-0"
                }`}
              >
                <p className="font-display text-[5.5rem] leading-[0.8] tracking-tight sm:text-[9rem] lg:text-[11rem]">
                  {entry.year}
                </p>
                <h3 className="font-display mt-3 text-2xl uppercase leading-none tracking-[0.025em] sm:mt-5 sm:text-4xl">
                  {entry.title}
                </h3>
                {entry.text && (
                  <ul className="mt-3 space-y-1.5 text-sm sm:mt-4 sm:space-y-2 sm:text-base">
                    {entry.text.split("\n").map((line, n) => (
                      <ResultLine key={n} line={line} />
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>

          <fieldset className="-mx-4 mt-auto overflow-x-auto px-4 pt-5 sm:-mx-2 sm:px-2 sm:pt-8">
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
      </div>
    </section>
  );
}
