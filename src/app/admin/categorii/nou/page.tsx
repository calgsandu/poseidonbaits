import { requireAdmin } from "@/lib/auth/helpers";
import { asc } from "drizzle-orm";
import { db } from "@/lib/db";
import { categories } from "@/lib/db/schema";
import { CategoryForm } from "@/components/admin/category-form";
import { Card, PageHeader } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function NewCategoryPage() {
  await requireAdmin();
  const parents = await db
    .select({ id: categories.id, name: categories.name })
    .from(categories)
    .orderBy(asc(categories.name));

  return (
    <div>
      <PageHeader
        title="Categorie nouă"
        description="Creează o nouă categorie sau subcategorie."
      />
      <Card>
        <CategoryForm mode="create" initialValues={{}} parents={parents} />
      </Card>
    </div>
  );
}
