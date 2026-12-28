import Link from "next/link";
import type { ReactNode } from "react";
import { Wave } from "@/components/ui/wave";

/** The shore: people and their catches above the water line, weights below it. */
export function Hero({ children }: { children: ReactNode }) {
  return (
    <section className="on-water relative overflow-hidden bg-gradient-to-b from-white to-[var(--water-sky)] [--dip:8.5rem]">
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-[var(--dip)] bg-[var(--water-top)]"
      />
      <div className="relative grid items-end gap-6 pt-7 lg:grid-cols-[29rem_minmax(0,1fr)] lg:gap-10 lg:pl-[max(1.5rem,calc(50vw-38.5rem))] lg:pt-12">
        <div className="px-4 lg:self-center lg:px-0 lg:pb-[calc(var(--dip)+2.75rem)]">
          <h1 className="font-display text-[clamp(3.4rem,16.5vw,6rem)] uppercase leading-[0.97] lg:text-[5.75rem]">
            Nadă făcută întâi pentru noi
          </h1>
          <p className="mt-4 max-w-[26rem] text-[17px] leading-relaxed text-[var(--color-primary)]/85">
            Din 2015 o verificăm cu undița în mână, pe baltă și la concursuri.
            Capturile de aici sunt ale noastre.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/magazin" className="btn btn-primary px-6">
              Alege nada
            </Link>
            <Link href="/despre-noi" className="btn btn-line px-6">
              Povestea noastră
            </Link>
          </div>
        </div>
        {children}
      </div>
      {/* Same colour as the water behind it, so it only draws the surface. */}
      <Wave slow className="absolute inset-x-0 bottom-[calc(var(--dip)-0.5rem)] h-10 text-[var(--water-top)] opacity-50" />
      <Wave className="absolute inset-x-0 bottom-[calc(var(--dip)-1.25rem)] h-10 text-[var(--water-top)]" />
    </section>
  );
}

export function CatchStripFallback() {
  return (
    <div className="flex gap-4 overflow-hidden px-4 pb-[var(--dip)] lg:px-0">
      <div className="aspect-[4/3] h-[66vw] max-h-[24rem] shrink-0 animate-pulse bg-[var(--color-primary)]/10 lg:h-[clamp(20rem,54vh,31rem)] lg:max-h-none" />
      <div className="aspect-video h-[66vw] max-h-[24rem] shrink-0 animate-pulse bg-[var(--color-primary)]/10 lg:h-[clamp(20rem,54vh,31rem)] lg:max-h-none" />
    </div>
  );
}
