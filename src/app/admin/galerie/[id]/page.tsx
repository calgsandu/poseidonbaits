import { requireAdmin } from "@/lib/auth/helpers";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { catchesGallery } from "@/lib/db/schema";
import { CatchForm } from "@/components/admin/catch-form";
import { Card, PageHeader } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function EditCatchPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const [row] = await db
    .select()
    .from(catchesGallery)
    .where(eq(catchesGallery.id, id))
    .limit(1);
  if (!row) notFound();

  return (
    <div>
      <PageHeader
        title={row.fishType ?? "Captură"}
        description="Editează detaliile capturii."
      />
      <Card>
        <CatchForm
          mode="edit"
          id={row.id}
          initialValues={{
            imageUrl: row.imageUrl,
            imagePublicId: row.imagePublicId,
            fishType: row.fishType ?? "",
            weight: row.weight ?? "",
            description: row.description ?? "",
            caughtBy: row.caughtBy ?? "",
            caughtAt: row.caughtAt ?? "",
            location: row.location ?? "",
            isFeatured: row.isFeatured,
            sortOrder: row.sortOrder,
          }}
        />
      </Card>
    </div>
  );
}
