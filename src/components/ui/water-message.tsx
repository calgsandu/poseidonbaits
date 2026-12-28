import type { ReactNode } from "react";
import { BaitDrawing } from "@/components/shop/bait-drawing";
import { Wave } from "@/components/ui/wave";

/** A full page that only has one thing to say: not found, or something broke. */
export function WaterMessage({
  title,
  children,
  action,
}: {
  title: string;
  children: ReactNode;
  action: ReactNode;
}) {
  return (
    <div className="pb-24 lg:pb-32">
      <div className="on-water relative overflow-hidden bg-gradient-to-b from-[var(--water-top)] from-20% to-[var(--water-bed)] text-white">
        <span aria-hidden className="absolute inset-x-0 top-0 h-10 bg-[var(--water-sky)] lg:h-16" />
        <Wave className="absolute inset-x-0 top-4 h-7 text-[var(--water-top)] lg:top-8 lg:h-10" />
        <div className="mx-auto grid max-w-7xl items-end gap-4 px-4 pt-24 lg:grid-cols-[1.2fr_1fr] lg:px-6 lg:pt-32">
          <div className="lg:pb-28">
            <h1 className="page-title max-w-[14ch]">{title}</h1>
            <div className="mt-4 max-w-lg text-[17px] leading-relaxed text-white/90">
              {children}
            </div>
            <div className="mt-7 flex flex-wrap gap-3">{action}</div>
          </div>
          <BaitDrawing kind="popup" color="#c6f12e" className="mx-auto w-full max-w-[17rem] lg:max-w-[25rem]" />
        </div>
        <div className="lake-bed relative -mt-1 h-16 lg:h-24">
          <Wave slow className="absolute inset-x-0 -bottom-px h-5 text-white lg:h-8" />
        </div>
      </div>
    </div>
  );
}
