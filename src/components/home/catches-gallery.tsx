import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { GalleryCatch } from "@/lib/db/queries";

export function CatchesGallery({ catches }: { catches: GalleryCatch[] }) {
  if (catches.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 lg:px-6">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-primary-light)]">
            Momente memorabile
          </p>
          <h2 className="font-display mt-1 text-3xl uppercase leading-none tracking-wide text-[var(--color-primary)] sm:text-4xl">
            Galerie de capturi
          </h2>
        </div>
        <Link
          href="/capturi"
          className="motion-press hidden text-sm font-semibold uppercase tracking-wider text-[color:color-mix(in_srgb,var(--color-primary)_70%,transparent)] hover:text-[var(--color-primary)] sm:flex sm:items-center sm:gap-1"
        >
          Vezi galeria <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="motion-reveal-list grid gap-3 sm:gap-4 lg:grid-cols-3">
        {catches.map((c) => {
          const title = [c.fishType, c.weight].filter(Boolean).join(" — ");
          const caption = c.caughtBy ?? c.location ?? "";
          return (
            <div
              key={c.id}
              className="motion-card group relative aspect-[4/5] overflow-hidden rounded-2xl lg:aspect-[3/4]"
            >
              <Image
                src={c.imageUrl}
                alt={title || "Captură"}
                fill
                sizes="(min-width: 1024px) 33vw, 100vw"
                className="motion-image object-cover group-hover:scale-[1.015]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-primary-dark)] via-transparent" />
              <div className="absolute bottom-0 left-0 p-5">
                {caption && (
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-secondary)]">
                    {caption}
                  </p>
                )}
                {title && (
                  <h3 className="font-display text-2xl uppercase leading-none text-white sm:text-3xl">
                    {title}
                  </h3>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
