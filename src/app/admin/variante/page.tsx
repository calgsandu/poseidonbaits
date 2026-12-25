import { requireAdmin } from "@/lib/auth/helpers";
import { asc } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  categories,
  categoryOptionTypes,
  variantOptionTypes,
  variantOptionValues,
} from "@/lib/db/schema";
import { PageHeader } from "@/components/admin/ui";
import {
  VariantsManager,
  type CategoryOption,
  type OptionType,
} from "@/components/admin/variants-manager";

export const dynamic = "force-dynamic";

export default async function AdminVariantsPage() {
  await requireAdmin();
  const [types, values, cats, assocs] = await Promise.all([
    db
      .select()
      .from(variantOptionTypes)
      .orderBy(asc(variantOptionTypes.name)),
    db
      .select()
      .from(variantOptionValues)
      .orderBy(asc(variantOptionValues.sortOrder), asc(variantOptionValues.value)),
    db
      .select({ id: categories.id, name: categories.name })
      .from(categories)
      .orderBy(asc(categories.sortOrder), asc(categories.name)),
    db.select().from(categoryOptionTypes),
  ]);

  const optionTypes: OptionType[] = types.map((t) => ({
    id: t.id,
    name: t.name,
    slug: t.slug,
    values: values
      .filter((v) => v.optionTypeId === t.id)
      .map((v) => ({ id: v.id, value: v.value, sortOrder: v.sortOrder })),
  }));

  const categoryOptions: CategoryOption[] = cats.map((c) => ({
    id: c.id,
    name: c.name,
    optionTypeIds: assocs
      .filter((a) => a.categoryId === c.id)
      .map((a) => a.optionTypeId),
  }));

  return (
    <div>
      <PageHeader
        title="Variante"
        description="Definește tipurile și valorile pentru variantele produselor, și asociază-le la categorii."
      />
      <VariantsManager
        optionTypes={optionTypes}
        categories={categoryOptions}
      />
    </div>
  );
}
