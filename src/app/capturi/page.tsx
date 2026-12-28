import type { Metadata } from "next";
import { CatchColumns } from "@/components/catches/catch-columns";
import { EmptyState, PageHeader } from "@/components/ui/page-header";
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
    <div className="mx-auto max-w-7xl px-4 pb-16 lg:px-6 lg:pb-20">
      <PageHeader crumbs={[{ label: title }]} title={title} />
      {catches.length === 0 ? (
        <EmptyState title="În curând">Pregătim primele capturi.</EmptyState>
      ) : (
        <CatchColumns catches={catches} />
      )}
    </div>
  );
}
