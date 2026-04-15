import Link from "next/link";
import Image from "next/image";

const CATEGORIES = [
  { name: "Pop-ups", slug: "pop-ups" },
  { name: "Wafters", slug: "wafters" },
  { name: "Boilies", slug: "boilies" },
  { name: "Groundbait", slug: "groundbait" },
  { name: "Pelete", slug: "pelete" },
  { name: "Mix PVA", slug: "mix-pva" },
];

export function CategoryShowcase() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-14 lg:px-6">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-secondary)]">
            Gama noastră
          </p>
          <h2 className="font-display mt-1 text-3xl uppercase leading-none tracking-wide sm:text-4xl">
            Descoperă categoriile
          </h2>
        </div>
        <Link
          href="/magazin"
          className="hidden text-sm font-semibold uppercase tracking-wider text-white/70 hover:text-white sm:block"
        >
          Vezi toate →
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:gap-5">
        {CATEGORIES.map((cat, i) => (
          <Link
            key={cat.slug}
            href={`/categorie/${cat.slug}`}
            className="group relative flex aspect-[4/5] items-end overflow-hidden rounded-2xl sm:aspect-square"
          >
            <Image
              src="/backgroundcategorii.png"
              alt={cat.name}
              fill
              sizes="(min-width: 1024px) 33vw, 50vw"
              className="object-cover transition duration-700 group-hover:scale-110"
              style={{ objectPosition: `${(i * 20) % 100}% center` }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#012237] via-[#023757]/40 to-transparent" />
            <div className="relative z-10 w-full p-4 text-center sm:p-5">
              <h3 className="font-display text-xl uppercase tracking-wide text-white sm:text-2xl lg:text-3xl">
                {cat.name}
              </h3>
              <span className="mt-1 inline-block text-[11px] font-semibold uppercase tracking-wider text-[var(--color-secondary)] opacity-0 transition group-hover:opacity-100">
                Vezi produse →
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
