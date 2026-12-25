import { requireAdmin } from "@/lib/auth/helpers";
import { asc } from "drizzle-orm";
import { db } from "@/lib/db";
import { categories } from "@/lib/db/schema";
import { ProductForm } from "@/components/admin/product-form";
import { Card, PageHeader } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  await requireAdmin();
  const cats = await db
    .select({ id: categories.id, name: categories.name })
    .from(categories)
    .orderBy(asc(categories.name));

  return (
    <div>
      <PageHeader
        title="Produs nou"
        description="După creare, vei putea adăuga variante."
      />
      <Card>
        <ProductForm mode="create" initialValues={{}} categories={cats} />
      </Card>
    </div>
  );
}
