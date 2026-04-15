import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function HeroSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-6 lg:px-6 lg:pt-8">
      <div className="grid gap-3 lg:grid-cols-5 lg:gap-4">
        {/* Banner principal */}
        <Link
          href="/magazin"
          className="group relative col-span-1 overflow-hidden rounded-2xl lg:col-span-3 aspect-[16/10] lg:aspect-auto lg:min-h-[460px]"
        >
          <Image
            src="/hero1.png"
            alt="Produse de cea mai înaltă calitate"
            fill
            priority
            sizes="(min-width: 1024px) 60vw, 100vw"
            className="object-cover transition duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-tr from-[#023757]/90 via-[#023757]/40 to-transparent" />
          <div className="absolute inset-0 flex flex-col justify-end p-6 sm:p-10">
            <span className="mb-3 inline-flex w-fit items-center gap-2 rounded-full bg-[var(--color-neon)] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#023757]">
              Competition Tested
            </span>
            <h1 className="font-display text-4xl uppercase leading-[0.95] tracking-wide text-white sm:text-5xl lg:text-6xl">
              Produse de cea mai <br className="hidden sm:block" />
              înaltă calitate
            </h1>
            <p className="mt-3 max-w-lg text-sm text-white/80 sm:text-base">
              Nadă profesională pentru crap, testată în competiții și folosită de
              pescari amatori.
            </p>
            <div className="mt-5 inline-flex w-fit items-center gap-2 rounded-full bg-[var(--color-secondary)] px-5 py-2.5 text-sm font-bold uppercase tracking-wider text-[#023757] transition group-hover:gap-3">
              Cumpără acum <ArrowRight className="h-4 w-4" />
            </div>
          </div>
        </Link>

        {/* Banner secundar sus */}
        <div className="col-span-1 grid grid-cols-2 gap-3 lg:col-span-2 lg:grid-cols-1 lg:gap-4">
          <Link
            href="/categorie/pop-ups"
            className="group relative overflow-hidden rounded-2xl aspect-square lg:aspect-auto"
          >
            <Image
              src="/hero2.png"
              alt="Pop-up Dumbells"
              fill
              sizes="(min-width: 1024px) 40vw, 50vw"
              className="object-cover transition duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#023757]/90 to-transparent" />
            <div className="absolute bottom-0 left-0 p-4 sm:p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-secondary)]">
                Noutate
              </p>
              <h2 className="font-display text-2xl uppercase leading-none text-white sm:text-3xl">
                Pop-up <br /> Dumbells
              </h2>
            </div>
          </Link>

          <Link
            href="/blog"
            className="group relative overflow-hidden rounded-2xl aspect-square lg:aspect-auto"
          >
            <Image
              src="/hero3.png"
              alt="Locul 1 la competiție"
              fill
              sizes="(min-width: 1024px) 40vw, 50vw"
              className="object-cover transition duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#023757]/90 to-transparent" />
            <div className="absolute bottom-0 left-0 p-4 sm:p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-neon)]">
                Competiție
              </p>
              <h2 className="font-display text-2xl uppercase leading-none text-white sm:text-3xl">
                Locul 1 <br /> la competiție
              </h2>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}
