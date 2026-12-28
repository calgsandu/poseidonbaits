"use client";

import Image from "next/image";
import {
  WeightTag,
  catchAlt,
  catchDetails,
  catchTitle,
  useCatchViewer,
} from "@/components/catches/catch-viewer";
import { splitColumns } from "@/lib/catch-layout";
import type { CatchPhoto } from "@/lib/catch-photos";

export function CatchColumns({ catches }: { catches: CatchPhoto[] }) {
  const { open, viewer } = useCatchViewer(catches);
  const many = catches.length > 6;
  const columns = splitColumns(catches.map((c) => c.ratio), many ? 3 : 2);

  return (
    <>
      {/* On a phone the columns dissolve and `order` brings back one list. */}
      <div className="flex flex-col gap-9 sm:flex-row sm:gap-5 lg:gap-6">
        {columns.map((items) => (
          <div key={items[0]} className="contents sm:flex sm:min-w-0 sm:flex-1 sm:flex-col sm:gap-9">
            {items.map((i) => {
              const item = catches[i]!;
              return (
                <article key={item.id} style={{ order: i }}>
                  <button
                    type="button"
                    onClick={() => open(i)}
                    style={{ aspectRatio: item.ratio }}
                    className="group relative block w-full overflow-hidden rounded-2xl bg-[var(--color-primary)]/10"
                  >
                    <Image
                      src={item.imageUrl}
                      alt={catchAlt(item)}
                      fill
                      preload={i === 0}
                      sizes={
                        many
                          ? "(min-width: 1280px) 400px, (min-width: 640px) 33vw, 100vw"
                          : "(min-width: 1280px) 610px, (min-width: 640px) 50vw, 100vw"
                      }
                      className="motion-image object-cover group-hover:scale-[1.015]"
                    />
                    {item.weight && (
                      <WeightTag className="absolute bottom-2.5 left-2.5 rounded-full px-3.5 py-1.5 text-2xl sm:bottom-4 sm:left-4 sm:px-4 sm:py-2 sm:text-3xl">
                        {item.weight}
                      </WeightTag>
                    )}
                  </button>
                  <h2 className="mt-3.5 font-display text-2xl uppercase leading-none tracking-wide sm:text-3xl">
                    {catchTitle(item)}
                  </h2>
                  {catchDetails(item) && (
                    <p className="mt-1.5 text-[15px] text-[var(--color-text-muted)]">
                      {catchDetails(item)}
                    </p>
                  )}
                  {item.description && (
                    <p className="mt-2 max-w-prose whitespace-pre-line text-[15px] leading-relaxed">
                      {item.description}
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        ))}
      </div>
      {viewer}
    </>
  );
}
