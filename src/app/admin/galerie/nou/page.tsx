import { CatchForm } from "@/components/admin/catch-form";
import { Card, PageHeader } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default function NewCatchPage() {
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
