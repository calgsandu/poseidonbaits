import { SectionHead } from "@/components/ui/section-head";
import type { TimelineEntry } from "@/lib/about-page";

/** Years and results, straight from the "Despre noi" timeline. */
export function Palmares({ timeline }: { timeline: TimelineEntry[] }) {
  if (timeline.length === 0) return null;

  return (
    <section className="mt-14 bg-[var(--color-surface)] py-12 lg:mt-20 lg:py-16">
      <div className="mx-auto max-w-7xl px-4 lg:px-6">
        <SectionHead title="Rezultate de concurs" href="/despre-noi" action="Povestea noastră" />
      </div>
      <ol className="scrollbar-none mx-auto flex max-w-7xl snap-x scroll-pl-4 overflow-x-auto overscroll-x-contain px-4 lg:scroll-pl-6 lg:px-6">
        {timeline.map((entry) => (
          <li
            key={`${entry.year}-${entry.title}`}
            className="w-64 shrink-0 snap-start pr-7 lg:w-auto lg:min-w-44 lg:flex-1 lg:shrink lg:pr-5"
          >
            <p className="font-display w-fit rounded-full bg-[var(--color-neon)] px-4 pb-1.5 pt-2 text-3xl leading-none">
              {entry.year}
            </p>
            <p className="mt-3 font-bold leading-snug">{entry.title}</p>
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
