import { requireAdmin } from "@/lib/auth/helpers";
import { asc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { categories } from "@/lib/db/schema";
import { CategoryForm } from "@/components/admin/category-form";
import { Card, PageHeader } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function EditCategoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id: idParam } = await params;
  const id = Number(idParam);
  if (!Number.isFinite(id)) notFound();

  const [row] = await db
    .select()
    .from(categories)
    .where(eq(categories.id, id))
    .limit(1);
  if (!row) notFound();

  const parents = await db
    .select({ id: categories.id, name: categories.name })
    .from(categories)
    .orderBy(asc(categories.name));

  return (
    <div>
      <PageHeader
        title={row.name}
        description="Editează categoria."
      />
      <Card>
        <CategoryForm
          mode="edit"
          id={row.id}
          parents={parents}
          initialValues={{
            name: row.name,
            slug: row.slug,
            description: row.description ?? "",
            imageUrl: row.imageUrl ?? "",
            parentId: row.parentId ?? "",
            sortOrder: row.sortOrder,
            isVisible: row.isVisible,
            seoTitle: row.seoTitle ?? "",
            seoDescription: row.seoDescription ?? "",
          }}
        />
      </Card>
    </div>
  );
}
