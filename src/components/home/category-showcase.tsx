import Link from "next/link";
import Image from "next/image";
import type { VisibleCategory } from "@/lib/db/queries";

export function CategoryShowcase({
  categories,
}: {
  categories: VisibleCategory[];
}) {
  if (categories.length === 0) return null;

  return (
    <section className="relative overflow-hidden py-14">
      <div className="absolute inset-0">
        <Image
          src="/backgroundcategorii.png"
          alt=""
          fill
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-[color:color-mix(in_srgb,var(--color-primary-deep)_18%,transparent)]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 lg:px-6">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white">
              Gama noastră
            </p>
            <h2 className="font-display mt-1 text-3xl uppercase leading-none tracking-wide text-white sm:text-4xl">
              Descoperă categoriile
            </h2>
          </div>
        </div>

        <div className="motion-reveal-list grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:gap-5">
          {categories.map((cat, i) => (
            <Link
              key={cat.slug}
              href={`/categorie/${cat.slug}`}
              className="motion-card group relative flex aspect-[4/5] items-end overflow-hidden rounded-2xl sm:aspect-square"
            >
              <Image
                src={cat.imageUrl ?? "/backgroundcategorii.png"}
                alt={cat.name}
                fill
                sizes="(min-width: 1024px) 33vw, 50vw"
                className="motion-image object-cover group-hover:scale-[1.015]"
                style={
                  cat.imageUrl
                    ? undefined
                    : { objectPosition: `${(i * 20) % 100}% center` }
                }
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-primary-dark)] via-[color:color-mix(in_srgb,var(--color-primary)_40%,transparent)] to-transparent" />
              <div className="relative z-10 w-full p-4 text-center sm:p-5">
                <h3 className="font-display text-xl uppercase tracking-wide text-white sm:text-2xl lg:text-3xl">
                  {cat.name}
                </h3>
                <span className="mt-1 inline-block text-[11px] font-semibold uppercase tracking-wider text-[var(--color-secondary)] opacity-0 transition-opacity duration-[var(--duration-180)] ease-[var(--ease-out)] group-hover:opacity-100">
                  Vezi produse →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
