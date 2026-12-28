import type { Metadata } from "next";
import Link from "next/link";
import { CatchColumns } from "@/components/catches/catch-columns";
import { withPhotoShapes } from "@/lib/catch-photos";
import { getAllCatches } from "@/lib/db/queries";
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

export default async function CatchesPage() {
  const catches = await withPhotoShapes(await getAllCatches());

  return (
    <div className="bg-[var(--color-surface)] text-[var(--color-primary)]">
      <div className="mx-auto max-w-7xl px-4 py-10 lg:px-6 lg:py-14">
        <nav className="mb-4 text-xs text-[var(--color-text-muted)]">
          <Link href="/" className="hover:text-[var(--color-primary)]">
            Acasă
          </Link>
          <span className="mx-2">/</span>
          <span>{title}</span>
        </nav>

        <h1 className="mb-8 font-display text-4xl uppercase leading-none tracking-wide sm:text-5xl">
          {title}
        </h1>

        {catches.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-black/10 bg-white py-16 text-center">
            <p className="font-display text-xl uppercase tracking-wide">
              În curând
            </p>
            <p className="mt-2 text-sm text-[var(--color-text-muted)]">
              Pregătim primele capturi.
            </p>
          </div>
        ) : (
          <CatchColumns catches={catches} />
        )}
      </div>
    </div>
  );
}
