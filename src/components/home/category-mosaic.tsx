import Image from "next/image";
import Link from "next/link";
import type { VisibleCategory } from "@/lib/db/queries";

/** Every root category. Some tiles are double, so the last row is always full. */
export function CategoryMosaic({ categories }: { categories: VisibleCategory[] }) {
  if (categories.length === 0) return null;

  const wideNeeded = (4 - (categories.length % 4)) % 4;
  const isWide = (i: number) => i % 3 === 1 && Math.floor(i / 3) < wideNeeded;

  return (
    <section className="mx-auto max-w-7xl px-4 pt-14 lg:px-6 lg:pt-20">
      <h2 className="section-title mb-6">Alege după cum pescuiești</h2>
      <ul className="grid grid-flow-dense grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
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
              className="on-water product-tile group relative flex h-44 items-end overflow-hidden rounded-2xl bg-[var(--water-mid)] sm:h-60 lg:h-64"
            >
              {category.imageUrl && (
                <Image
                  src={category.imageUrl}
                  alt=""
                  fill
                  sizes={isWide(i) ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 25vw, 50vw"}
                  className="motion-image object-cover group-hover:scale-[1.03]"
                />
              )}
              <span className="relative w-full bg-gradient-to-t from-[var(--water-bed)] via-[var(--water-bed)]/70 to-transparent px-4 pb-3 pt-14 font-display text-[1.65rem] uppercase leading-none text-white sm:text-4xl">
                {category.name}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
