import Image from "next/image";
import Link from "next/link";
import { PhotoLabel } from "@/components/home/hero-section";
import { SectionHead } from "@/components/ui/section-head";
import type { VisibleCategory } from "@/lib/db/queries";

/** The main categories. Some photos are double, so the last row is always full. */
export function CategoryShowcase({ categories }: { categories: VisibleCategory[] }) {
  if (categories.length === 0) return null;

  const wideNeeded = (4 - (categories.length % 4)) % 4;
  const isWide = (i: number) => i % 3 === 1 && Math.floor(i / 3) < wideNeeded;

  return (
    <section className="mx-auto max-w-7xl px-4 pt-10 sm:pt-14 lg:px-6 lg:pt-20">
      <SectionHead title="Descoperă categoriile" />
      <ul className="grid grid-flow-dense grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {categories.map((category, i) => (
          <li
            key={category.id}
            className={
              isWide(i)
                ? "col-span-2"
                : // Keeps the phone grid full too when the count is odd.
                  i === categories.length - 1 && (categories.length + wideNeeded) % 2 === 1
                  ? "col-span-2 lg:col-span-1"
                  : ""
            }
          >
            <Link
              href={`/categorie/${category.slug}`}
              className="group relative block h-32 overflow-hidden rounded-2xl bg-[var(--color-surface)] sm:h-60 lg:h-64"
            >
              <Image
                src={category.imageUrl ?? "/backgroundcategorii.webp"}
                alt=""
                fill
                sizes={
                  isWide(i)
                    ? "(min-width: 1280px) 620px, (min-width: 1024px) 50vw, 100vw"
                    : "(min-width: 1280px) 300px, (min-width: 1024px) 25vw, 50vw"
                }
                className="motion-image object-cover group-hover:scale-[1.015]"
              />
              <PhotoLabel>{category.name}</PhotoLabel>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
