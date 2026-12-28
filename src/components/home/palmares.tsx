import { SectionHead } from "@/components/ui/section-head";
import type { TimelineEntry } from "@/lib/about-page";

/** Years and results, straight from the "Despre noi" timeline. */
export function Palmares({ timeline }: { timeline: TimelineEntry[] }) {
  if (timeline.length === 0) return null;

  return (
    <section className="mt-10 bg-[var(--color-surface)] py-9 sm:mt-14 sm:py-12 lg:mt-20 lg:py-16">
      <div className="mx-auto max-w-7xl px-4 lg:px-6">
        <SectionHead title="Povestea noastră" href="/despre-noi" action="Citește tot" />
        {/* The shop's own words, from the "Despre noi" page. */}
        <p className="mb-5 text-[15px] leading-relaxed sm:-mt-3 sm:mb-8 sm:text-lg">
          Nu pornim de la promisiuni frumoase, ci de la ce am verificat cu undița în mână.
        </p>
        <ol className="border-b border-[var(--color-line)]">
          {timeline.map((entry) => (
            <li
              key={`${entry.year}-${entry.title}`}
              className="grid grid-cols-[3.25rem_1fr] items-baseline gap-x-3 border-t border-[var(--color-line)] py-2.5 sm:grid-cols-[6rem_1fr_1.5fr] sm:gap-x-6 sm:py-3.5"
            >
              <p className="font-display text-2xl leading-none sm:text-3xl">{entry.year}</p>
              <p className="text-[15px] font-bold leading-snug sm:text-base">{entry.title}</p>
              {entry.text && (
                <p className="col-start-2 whitespace-pre-line text-[13px] leading-snug text-[var(--color-text-muted)] max-sm:mt-0.5 sm:col-start-3 sm:text-[15px] sm:leading-relaxed">
                  {entry.text}
                </p>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
