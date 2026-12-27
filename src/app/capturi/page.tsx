import type { Metadata } from "next";
import Image from "next/image";
import { EmptyState, PageHeader } from "@/components/ui/page-header";
import { Wave } from "@/components/ui/wave";
import { getAllCatches, type GalleryCatch } from "@/lib/db/queries";
import { canonical, openGraph, twitter } from "@/lib/seo";

const title = "Galerie de capturi";
const description =
  "Capturile pescarilor care folosesc nadă Poseidon Baits: crapi prinși la partide și competiții, cu greutate și locație.";

export const metadata: Metadata = {
  title,
  description,
  alternates: canonical("/capturi"),
  openGraph: openGraph("/capturi", { title, description }),
  twitter: { ...twitter, title, description },
};

// caught_at is a plain "YYYY-MM-DD" date, so format it in UTC to keep the day.
function formatCatchDate(date: string) {
  return new Date(date).toLocaleDateString("ro-RO", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** The photo stands on the water line; who and how heavy is written below it. */
function CatchItem({ item, first }: { item: GalleryCatch; first: boolean }) {
  const details = [
    item.caughtBy,
    item.location,
    item.caughtAt && formatCatchDate(item.caughtAt),
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <li
      id={`captura-${item.id}`}
      className={`scroll-mt-[calc(var(--header-h)+1.5rem)] overflow-hidden rounded-2xl text-white outline-4 outline-offset-4 outline-transparent transition-[outline-color] duration-500 target:outline-[var(--color-neon)] ${
        first ? "lg:col-span-2 lg:grid lg:grid-cols-[1.7fr_1fr]" : ""
      }`}
    >
      {/* The size only reserves space while loading: h-auto then follows the
          photo's own shape, so nothing is cropped. */}
      <Image
        src={item.imageUrl}
        alt={[item.fishType, item.weight].filter(Boolean).join(", ") || "Captură"}
        width={1200}
        height={900}
        priority={first}
        sizes={first ? "(min-width: 1024px) 800px, 100vw" : "(min-width: 1024px) 600px, 100vw"}
        className="h-auto w-full"
      />
      <div
        className={`relative bg-gradient-to-b from-[var(--water-top)] to-[var(--water-bed)] px-5 pb-6 pt-7 ${first ? "lg:flex lg:flex-col lg:justify-end lg:p-9" : ""}`}
      >
        <Wave
          className={`absolute inset-x-0 -top-5 h-6 text-[var(--water-top)] ${first ? "lg:hidden" : ""}`}
        />
        {item.weight && (
          <p
            className={`font-display uppercase leading-none ${
              first ? "text-7xl lg:text-[7.5rem]" : "text-6xl"
            }`}
          >
            {item.weight}
          </p>
        )}
        {item.fishType && <h2 className="mt-2 text-xl font-bold">{item.fishType}</h2>}
        {details && <p className="mt-1 text-[16px] text-white/85">{details}</p>}
        {item.description && (
          <p className="mt-3 whitespace-pre-line text-[16px] leading-relaxed text-white/90">
            {item.description}
          </p>
        )}
      </div>
    </li>
  );
}

export default async function CatchesPage() {
  const catches = await getAllCatches();

  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 lg:px-6 lg:pb-32">
      <PageHeader crumbs={[{ label: "Capturi" }]} title="Capturi">
        Crapi scoși cu nada noastră, la partide și la concursuri.
      </PageHeader>
      {catches.length === 0 ? (
        <EmptyState title="Punem primele capturi în curând" />
      ) : (
        <ul className="grid items-start gap-5 lg:grid-cols-2 lg:gap-7">
          {catches.map((item, i) => (
            <CatchItem key={item.id} item={item} first={i === 0} />
          ))}
        </ul>
      )}
    </div>
  );
}
