import { requireAdmin } from "@/lib/auth/helpers";
import { CatchForm } from "@/components/admin/catch-form";
import { PageHeader } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function NewCatchPage() {
  await requireAdmin();
  return (
    <div>
      <PageHeader
        title="Captură nouă"
      />
      <CatchForm mode="create" initialValues={{}} />
    </div>
  );
}
