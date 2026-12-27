"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useRef } from "react";
import type { GalleryCatch } from "@/lib/db/queries";

/** Catch photos standing on the shore, whole, with their weight under water. */
export function CatchStrip({ catches }: { catches: GalleryCatch[] }) {
  const list = useRef<HTMLUListElement>(null);
  const move = (direction: 1 | -1) =>
    list.current?.scrollBy({
      left: direction * list.current.clientWidth * 0.75,
      behavior: "smooth",
    });

  return (
    <div className="relative min-w-0">
      <ul
        ref={list}
        className="scrollbar-none flex snap-x snap-proximity scroll-pl-4 gap-3 overflow-x-auto overscroll-x-contain px-4 lg:scroll-pl-0 lg:gap-4 lg:pl-0 lg:pr-6"
      >
        {catches.map((item, i) => (
          <li key={item.id} className="shrink-0 snap-start">
            <Link href={`/capturi#captura-${item.id}`} className="block">
              {/* The size only reserves space: the photo keeps its own shape. */}
              <Image
                src={item.imageUrl}
                alt={[item.fishType, item.weight, item.caughtBy].filter(Boolean).join(", ") || "Captură"}
                width={1200}
                height={900}
                priority={i === 0}
                sizes="(min-width: 1024px) 720px, 92vw"
                className="h-[66vw] max-h-[24rem] w-auto max-w-none lg:h-[clamp(20rem,54vh,31rem)] lg:max-h-none"
              />
              <span className="flex h-[var(--dip)] flex-col justify-center pt-5 text-white">
                {item.weight && (
                  <span className="font-display text-5xl uppercase leading-none sm:text-6xl">
                    {item.weight}
                  </span>
                )}
                <span className="mt-1 text-[15px] text-white/85">
                  {[item.caughtBy, item.location].filter(Boolean).join(", ")}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {catches.length > 1 && (
        <div className="absolute bottom-6 right-6 hidden gap-2 text-white lg:flex">
          <button
            type="button"
            aria-label="Capturile dinainte"
            onClick={() => move(-1)}
            className="motion-press flex h-12 w-12 items-center justify-center rounded-full bg-white/15 hover:bg-[var(--color-secondary)] hover:text-[var(--color-primary-dark)]"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            aria-label="Capturile următoare"
            onClick={() => move(1)}
            className="motion-press flex h-12 w-12 items-center justify-center rounded-full bg-white/15 hover:bg-[var(--color-secondary)] hover:text-[var(--color-primary-dark)]"
          >
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      )}
    </div>
  );
}
