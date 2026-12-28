import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const SMALL = [
  { href: "/categorie/pop-up", image: "/hero2.webp", title: "Pop-up Dumbells" },
  { href: "/despre-noi", image: "/hero3.webp", title: "Locul 1 la competiție" },
];

export function HeroSection() {
  return (
    <section className="mx-auto grid max-w-7xl gap-3 px-4 pt-4 sm:gap-4 lg:grid-cols-5 lg:px-6 lg:pt-6">
      <Link
        href="/magazin"
        className="group relative aspect-[10/11] overflow-hidden rounded-2xl bg-[var(--color-primary)] sm:aspect-[16/10] lg:col-span-3 lg:aspect-auto lg:min-h-[480px]"
      >
        {/* The photo ends above the words, so they never cover a product. */}
        <div className="absolute inset-x-0 top-0 h-[64%] sm:h-[71%]">
          <Image
            src="/hero1.webp"
            alt=""
            fill
            preload
            sizes="(min-width: 1280px) 740px, (min-width: 1024px) 60vw, 100vw"
            className="object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[var(--color-primary)] to-transparent" />
        </div>
        <div className="absolute inset-x-0 bottom-0 p-4 sm:flex sm:items-end sm:justify-between sm:gap-6 sm:p-8">
          <div>
            <h1 className="font-display text-[2rem] uppercase leading-[0.95] tracking-[0.02em] text-white [text-wrap:balance] sm:text-5xl">
              Produse de cea mai înaltă calitate
            </h1>
            <p className="mt-2 text-sm text-white/90 sm:mt-3 sm:text-lg">
              Nadă pentru crap, testată în competiție.
            </p>
          </div>
          <span className="btn btn-neon mt-3.5 shrink-0 px-5 sm:mt-5 sm:px-6 group-hover:bg-[#a6d41c]">
            Cumpără acum
            <ArrowRight aria-hidden className="h-[18px] w-[18px]" />
          </span>
        </div>
      </Link>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-2 lg:grid-cols-1">
        {SMALL.map(({ href, image, title }) => (
          <Link
            key={href}
            href={href}
            className="group relative aspect-[5/4] overflow-hidden rounded-2xl lg:aspect-auto"
          >
            <Image
              src={image}
              alt=""
              fill
              preload
              sizes="(min-width: 1280px) 490px, (min-width: 1024px) 40vw, 50vw"
              className="motion-image object-cover group-hover:scale-[1.015]"
            />
            <PhotoLabel>{title}</PhotoLabel>
          </Link>
        ))}
      </div>
    </section>
  );
}

/** A name on a photo, readable on any picture without darkening it. */
export function PhotoLabel({ children }: { children: string }) {
  return (
    <span className="font-display absolute bottom-2 left-2 max-w-[calc(100%-1rem)] rounded-[1.4rem] bg-white px-2.5 pb-0.5 pt-1 text-[0.95rem] uppercase leading-none tracking-[0.02em] text-[var(--color-primary)] transition-colors duration-[var(--duration-180)] group-hover:bg-[var(--color-neon)] sm:bottom-4 sm:left-4 sm:px-5 sm:pb-2 sm:pt-2.5 sm:text-[1.7rem]">
      {children}
    </span>
  );
}
