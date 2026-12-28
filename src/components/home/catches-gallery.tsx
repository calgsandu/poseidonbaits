"use client";

import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { WeightTag, catchAlt, useCatchViewer } from "@/components/catches/catch-viewer";
import { arrangeHome } from "@/lib/catch-layout";
import type { CatchPhoto } from "@/lib/catch-photos";

function CatchTile({
  item,
  onOpen,
  sizes,
  large = false,
  className = "",
  style,
}: {
  item: CatchPhoto;
  onOpen: () => void;
  sizes: string;
  large?: boolean;
  className?: string;
  style: CSSProperties;
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      style={style}
      className={`@container group relative block min-w-0 overflow-hidden rounded-2xl bg-[var(--color-surface)] ${className}`}
    >
      <Image
        src={item.imageUrl}
        alt={catchAlt(item)}
        fill
        sizes={sizes}
        className="motion-image object-cover group-hover:scale-[1.015]"
      />
      <span
        aria-hidden
        className={`absolute bottom-2 left-2 flex max-w-[calc(100%-1rem)] items-stretch overflow-hidden rounded-full text-left ${
          large ? "sm:bottom-4 sm:left-4" : ""
        }`}
      >
        {item.weight && (
          <WeightTag
            className={`flex items-center ${large ? "px-3 py-1.5 text-xl sm:px-5 sm:py-2.5 sm:text-4xl" : "px-2.5 py-1 text-lg"}`}
          >
            {item.weight}
          </WeightTag>
        )}
        {item.caughtBy && (
          <span
            className={`hidden min-w-0 items-center bg-white pl-2 pr-3 text-[13px] font-bold text-[var(--color-primary)] @[14rem]:flex ${
              large ? "sm:pl-4 sm:pr-5 sm:text-base" : ""
            }`}
          >
            <span className="truncate">{item.caughtBy}</span>
          </span>
        )}
      </span>
    </button>
  );
}

export function CatchesGallery({ catches }: { catches: CatchPhoto[] }) {
  const { open, viewer } = useCatchViewer(catches);
  if (catches.length === 0) return null;

  const { lead, rest, stacked, restWidth, width } = arrangeHome(catches.map((c) => c.ratio));
  const first = catches[lead]!;

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 lg:px-6">
      <div className="mb-6 flex items-center justify-between gap-4 sm:mb-8">
        <h2 className="font-display text-3xl uppercase leading-none tracking-wide text-[var(--color-primary)] sm:text-4xl">
          Galerie de capturi
        </h2>
        <Link
          href="/capturi"
          className="motion-press shrink-0 rounded-full bg-[var(--color-neon)] px-5 py-2.5 text-sm font-bold text-[var(--color-primary)] hover:brightness-95"
        >
          Vezi toate
        </Link>
      </div>

      {/* Every box has the shape of its photo, so no fish loses its tail. */}
      <div
        className="flex flex-col gap-2 sm:gap-3 lg:flex-row"
        style={{ maxWidth: `${width * 38}rem` }}
      >
        <div className="min-w-0 lg:basis-0" style={{ flexGrow: first.ratio }}>
          <CatchTile
            item={first}
            onOpen={() => open(lead)}
            large
            sizes="(min-width: 1280px) 980px, (min-width: 1024px) 78vw, 100vw"
            className="w-full"
            style={{ aspectRatio: first.ratio }}
          />
        </div>
        {rest.length > 0 && (
          <div
            className={`flex min-w-0 gap-2 sm:gap-3 lg:basis-0 ${stacked ? "lg:flex-col" : ""}`}
            style={{ flexGrow: restWidth }}
          >
            {rest.map((i) => {
              const item = catches[i]!;
              return (
                <CatchTile
                  key={item.id}
                  item={item}
                  onOpen={() => open(i)}
                  sizes="(min-width: 1024px) 40vw, 66vw"
                  className={`aspect-(--ratio) basis-0 grow-(--ratio) ${
                    stacked ? "lg:aspect-auto lg:min-h-0 lg:grow-(--tall)" : ""
                  }`}
                  style={{ "--ratio": item.ratio, "--tall": 1 / item.ratio } as CSSProperties}
                />
              );
            })}
          </div>
        )}
      </div>
      {viewer}
    </section>
  );
}
