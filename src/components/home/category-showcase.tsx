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
          <Link
            href="/magazin"
            className="hidden !text-white visited:!text-white hover:!text-white/80 text-sm font-semibold uppercase tracking-wider transition sm:block"
          >
            <span className="!text-white visited:!text-white">
              Vezi toate →
            </span>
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
              <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-primary-dark)] via-[color:color-mix(in_srgb,var(--color-primary)_40%,transparent)] to-transparent" />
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
      </div>
    </section>
  );
}
