import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function HeroSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-6 lg:px-6 lg:pt-8">
      <div className="motion-reveal-list grid gap-3 sm:gap-4 lg:grid-cols-5 lg:gap-4">
        {/* Banner principal */}
        <Link
          href="/magazin"
          className="motion-card group relative col-span-1 aspect-[5/6] overflow-hidden rounded-2xl sm:aspect-[16/10] lg:col-span-3 lg:aspect-auto lg:min-h-[460px]"
        >
          <Image
            src="/hero1.png"
            alt="Produse de cea mai înaltă calitate"
            fill
            priority
            sizes="(min-width: 1024px) 60vw, 100vw"
            className="motion-image object-cover object-[62%_center] group-hover:scale-[1.015] sm:object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[color:color-mix(in_srgb,var(--color-primary)_92%,transparent)] via-[color:color-mix(in_srgb,var(--color-primary)_58%,transparent)] to-[color:color-mix(in_srgb,var(--color-primary)_18%,transparent)] sm:bg-gradient-to-tr sm:from-[color:color-mix(in_srgb,var(--color-primary)_90%,transparent)] sm:via-[color:color-mix(in_srgb,var(--color-primary)_40%,transparent)] sm:to-transparent" />
          <div className="absolute inset-0 flex flex-col justify-end p-5 sm:p-10">
            <span className="mb-3 inline-flex w-fit items-center gap-2 rounded-full bg-[var(--color-neon)] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[var(--color-primary)] sm:text-xs">
             Testat
            </span>
            <h1 className="font-display max-w-none text-[2.7rem] uppercase leading-[0.9] tracking-[0.02em] text-white sm:max-w-none sm:text-5xl sm:leading-[0.95] sm:tracking-wide lg:text-6xl">
              Produse de cea mai înaltă calitate
            </h1>
            <p className="mt-3 max-w-[19rem] text-base leading-snug text-white/82 sm:max-w-lg sm:text-base">
              Nadă profesională pentru crap, testată în competiții și folosită de
              pescari amatori.
            </p>
            <div className="motion-press mt-5 inline-flex w-fit items-center gap-2 rounded-full bg-[var(--color-secondary)] px-5 py-3 text-sm font-bold uppercase tracking-wider text-[var(--color-primary)] group-hover:bg-white sm:px-5 sm:py-2.5">
              Cumpără acum
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
            </div>
          </div>
        </Link>

        {/* Banner secundar sus */}
        <div className="col-span-1 grid grid-cols-2 gap-3 lg:col-span-2 lg:grid-cols-1 lg:gap-4">
          <Link
            href="/categorie/pop-ups"
            className="motion-card group relative aspect-[5/4] overflow-hidden rounded-2xl sm:aspect-square lg:aspect-auto"
          >
            <Image
              src="/hero2.png"
              alt="Pop-up Dumbells"
              fill
              sizes="(min-width: 1024px) 40vw, 50vw"
              className="motion-image object-cover group-hover:scale-[1.015]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[color:color-mix(in_srgb,var(--color-primary)_90%,transparent)] to-transparent" />
            <div className="absolute bottom-0 left-0 p-3 sm:p-5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-secondary)] sm:text-xs">
                Noutate
              </p>
              <h2 className="font-display text-[1.75rem] uppercase leading-[0.88] text-white sm:text-3xl">
                Pop-up Dumbells
              </h2>
            </div>
          </Link>

          <Link
            href="/blog"
            className="motion-card group relative aspect-[5/4] overflow-hidden rounded-2xl sm:aspect-square lg:aspect-auto"
          >
            <Image
              src="/hero3.png"
              alt="Locul 1 la competiție"
              fill
              sizes="(min-width: 1024px) 40vw, 50vw"
              className="motion-image object-cover group-hover:scale-[1.015]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[color:color-mix(in_srgb,var(--color-primary)_90%,transparent)] to-transparent" />
            <div className="absolute bottom-0 left-0 p-3 sm:p-5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-neon)] sm:text-xs">
                Competiție
              </p>
              <h2 className="font-display text-[1.75rem] uppercase leading-[0.88] text-white sm:text-3xl">
                Locul 1 la competiție
              </h2>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}
