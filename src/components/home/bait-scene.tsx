import Link from "next/link";
import { BaitDrawing } from "@/components/shop/bait-drawing";
import { getBaitBehavior } from "@/lib/bait-behavior";
import type { VisibleCategory } from "@/lib/db/queries";

// From the bait that floats highest to the one that falls in a heap.
const SCENE = [
  { slug: "pop-up", color: "#ff5c7a" },
  { slug: "wafters", color: "#ffd23f" },
  { slug: "boilies-carlig", color: "#c4503f" },
  { slug: "groundbait", color: "#d9b36c" },
  { slug: "mix-pva", color: "#f08a1d" },
];

/** A cut through the lake: every bait at the depth where it really stays. */
export function BaitScene({ categories }: { categories: VisibleCategory[] }) {
  const baits = SCENE.flatMap(({ slug, color }) => {
    const category = categories.find((c) => c.slug === slug);
    const behavior = getBaitBehavior(slug);
    return category && behavior ? [{ category, behavior, color }] : [];
  });
  if (baits.length === 0) return null;

  return (
    <section className="on-water relative overflow-hidden bg-gradient-to-b from-[var(--water-top)] via-[var(--water-mid)] via-45% to-[var(--water-bed)] text-white [--bed:13rem]">
      <div aria-hidden className="lake-bed absolute inset-x-0 bottom-0 h-[var(--bed)]" />
      <h2 className="section-title relative mx-auto max-w-7xl px-4 pt-8 lg:px-6 lg:pt-10">
        Cum stă nada în apă
      </h2>
      <div className="scrollbar-none relative overflow-x-auto overscroll-x-contain">
        <ul className="mx-auto flex w-max snap-x lg:w-full lg:max-w-7xl lg:px-2">
          {baits.map(({ category, behavior, color }) => (
            <li
              key={category.id}
              className="group relative w-[62vw] max-w-[17rem] snap-start lg:w-1/5 lg:max-w-none"
            >
              <Link href={`/categorie/${category.slug}`} className="flex h-full flex-col">
                <BaitDrawing
                  kind={behavior.kind}
                  color={color}
                  className="mt-4 w-full px-2 lg:mt-6"
                />
                <span className="flex h-[var(--bed)] flex-col px-4 pt-7">
                  <span className="font-display text-3xl uppercase leading-none underline-offset-4 group-hover:underline">
                    {category.name}
                  </span>
                  <span className="mt-2 text-[15px] font-semibold leading-snug">
                    {behavior.title}
                  </span>
                  <span className="mt-1 text-[15px] leading-snug text-white/80">
                    {behavior.text}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
