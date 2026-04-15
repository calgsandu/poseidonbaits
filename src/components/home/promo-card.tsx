import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function PromoCard() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-8 lg:px-6">
      <Link
        href="/magazin/boilies-squid-prune"
        className="group relative flex overflow-hidden rounded-3xl bg-gradient-to-r from-[#023757] via-[#034873] to-[#023757] p-6 sm:p-10"
      >
        <div className="relative z-10 flex-1">
          <span className="inline-flex items-center gap-2 rounded-full bg-[var(--color-neon)] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#023757]">
            Bestseller
          </span>
          <h2 className="font-display mt-4 text-3xl uppercase leading-none text-white sm:text-5xl">
            Boilies de Cârlig
            <br /> Squid & Prună
          </h2>
          <p className="mt-3 max-w-md text-sm text-white/70 sm:text-base">
            Aroma de squid și prună cu piper negru — alegerea pescarilor de
            competiție pentru capturi consistente.
          </p>
          <div className="mt-5 flex items-baseline gap-3">
            <span className="font-display text-4xl text-white sm:text-5xl">
              35 lei
            </span>
            <span className="text-lg text-white/50 line-through">50 lei</span>
          </div>
          <div className="mt-5 inline-flex w-fit items-center gap-2 rounded-full bg-[var(--color-secondary)] px-5 py-2.5 text-sm font-bold uppercase tracking-wider text-[#023757] transition group-hover:gap-3">
            Comandă acum <ArrowRight className="h-4 w-4" />
          </div>
        </div>

        <div className="pointer-events-none absolute -right-10 top-1/2 h-[120%] w-1/2 -translate-y-1/2 opacity-60 sm:opacity-90">
          <Image
            src="/hero1.png"
            alt=""
            fill
            sizes="50vw"
            className="object-contain"
          />
        </div>
      </Link>
    </section>
  );
}
