import { requireAdmin } from "@/lib/auth/helpers";
import { CatchForm } from "@/components/admin/catch-form";
import { Card, PageHeader } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function NewCatchPage() {
  await requireAdmin();
  return (
    <div>
      <PageHeader
        title="Captură nouă"
        description="Adaugă o fotografie de captură în galerie."
      />
      <Card>
        <CatchForm mode="create" initialValues={{}} />
      </Card>
    </div>
  );
}
