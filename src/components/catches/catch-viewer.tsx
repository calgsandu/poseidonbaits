"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useRef, type ReactNode } from "react";
import type { CatchPhoto } from "@/lib/catch-photos";

// caught_at is a plain "YYYY-MM-DD" date, so format it in UTC to keep the day.
function formatCatchDate(date: string) {
  return new Date(date)
    .toLocaleDateString("ro-RO", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    })
    .replaceAll(" ", "\u00a0");
}

/** The angler is the headline; the fish takes that place when nobody is named. */
export const catchTitle = (item: CatchPhoto) => item.caughtBy || item.fishType || "Captură";

export const catchDetails = (item: CatchPhoto) =>
  [item.caughtBy && item.fishType, item.location, item.caughtAt && formatCatchDate(item.caughtAt)]
    .filter(Boolean)
    .join(", ");

export const catchAlt = (item: CatchPhoto) =>
  [item.fishType, item.weight, item.caughtBy].filter(Boolean).join(", ") || "Captură";

export function WeightTag({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={`whitespace-nowrap bg-[var(--color-neon)] font-display uppercase leading-none text-[var(--color-primary)] ${className}`}
    >
      {children}
    </span>
  );
}

const roundButton =
  "motion-press flex h-12 w-12 items-center justify-center rounded-full";

/** Full screen photos: swipe, arrows or the keyboard to move, Esc to close. */
export function useCatchViewer(catches: CatchPhoto[]) {
  const dialog = useRef<HTMLDialogElement>(null);
  const track = useRef<HTMLUListElement>(null);

  function show(index: number, behavior: ScrollBehavior) {
    const el = track.current;
    el?.scrollTo({ left: index * el.clientWidth, behavior });
  }

  function open(index: number) {
    dialog.current?.showModal();
    show(index, "instant");
  }

  function step(by: number) {
    const el = track.current;
    if (!el) return;
    const now = Math.round(el.scrollLeft / el.clientWidth);
    show((now + by + catches.length) % catches.length, "smooth");
  }

  const viewer = (
    <dialog
      ref={dialog}
      aria-label="Poze cu capturi"
      onKeyDown={(e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        step(e.key === "ArrowLeft" ? -1 : 1);
      }}
      className="catch-viewer m-0 h-dvh max-h-none w-screen max-w-none bg-black text-white"
    >
      <ul
        ref={track}
        className="flex h-full snap-x snap-mandatory overflow-x-auto overscroll-contain [scrollbar-width:none]"
      >
        {catches.map((item) => (
          <li key={item.id} className="flex h-full w-full shrink-0 snap-center snap-always flex-col">
            <div className="relative min-h-0 flex-1">
              <Image
                src={item.imageUrl}
                alt={catchAlt(item)}
                fill
                loading="lazy"
                sizes="100vw"
                className="object-contain"
              />
            </div>
            <div className="mx-auto w-full max-w-3xl px-4 pb-22 pt-4 lg:pb-8">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                {item.weight && (
                  <WeightTag className="rounded-full px-4 py-1.5 text-3xl">{item.weight}</WeightTag>
                )}
                <p className="text-lg font-bold">{catchTitle(item)}</p>
              </div>
              {catchDetails(item) && (
                <p className="mt-2 text-[15px] text-white/75">{catchDetails(item)}</p>
              )}
              {item.description && (
                <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed text-white/90">
                  {item.description}
                </p>
              )}
            </div>
          </li>
        ))}
      </ul>

      <button
        type="button"
        aria-label="Închide"
        onClick={() => dialog.current?.close()}
        className={`${roundButton} absolute right-4 top-4 bg-black/60 text-white hover:bg-black`}
      >
        <X className="h-6 w-6" />
      </button>
      {catches.length > 1 && (
        <div className="absolute bottom-6 right-4 flex gap-2 sm:bottom-8 sm:right-8">
          {[
            { by: -1, label: "Poza dinainte", Icon: ChevronLeft },
            { by: 1, label: "Poza următoare", Icon: ChevronRight },
          ].map(({ by, label, Icon }) => (
            <button
              key={by}
              type="button"
              aria-label={label}
              onClick={() => step(by)}
              className={`${roundButton} bg-[var(--color-neon)] text-[var(--color-primary)] hover:brightness-95`}
            >
              <Icon className="h-6 w-6" />
            </button>
          ))}
        </div>
      )}
    </dialog>
  );

  return { open, viewer };
}
