import Link from "next/link";
import type { TimelineEntry } from "@/lib/about-page";

/** Years and results, straight from the "Despre noi" timeline. */
export function Palmares({ timeline }: { timeline: TimelineEntry[] }) {
  if (timeline.length === 0) return null;

  return (
    <section className="mt-14 bg-[var(--water-sky)] py-12 lg:mt-20 lg:py-16">
      <div className="mx-auto max-w-7xl px-4 lg:px-6">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <h2 className="section-title">Rezultate de concurs</h2>
          <Link
            href="/despre-noi"
            className="pb-0.5 text-[15px] font-semibold underline decoration-[var(--color-secondary)] decoration-2 underline-offset-[6px] hover:decoration-[var(--color-primary)]"
          >
            Toată povestea
          </Link>
        </div>
      </div>
      <ol className="scrollbar-none mx-auto mt-8 flex max-w-7xl snap-x scroll-pl-4 overflow-x-auto overscroll-x-contain px-4 lg:scroll-pl-6 lg:px-6">
        {timeline.map((entry) => (
          <li
            key={`${entry.year}-${entry.title}`}
            className="w-64 shrink-0 snap-start border-t-[3px] border-[var(--water-top)] pr-7 pt-4 lg:w-auto lg:min-w-44 lg:flex-1 lg:shrink lg:pr-5"
          >
            <p className="font-display text-5xl leading-none text-[var(--water-top)]">
              {entry.year}
            </p>
            <p className="mt-2 font-bold leading-snug">{entry.title}</p>
            {entry.text && (
              <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-[var(--color-primary)]/80">
                {entry.text}
              </p>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
