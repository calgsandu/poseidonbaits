import { AboutForm } from "@/components/admin/about-form";
import { PageHeader } from "@/components/admin/ui";
import { getAboutContent } from "@/lib/about-page";

export const dynamic = "force-dynamic";

export default async function AdminAboutPage() {
  return (
    <div>
      <PageHeader
        title="Despre noi"
        description="Textul paginii „Despre noi” de pe site."
      />
      <AboutForm initialContent={await getAboutContent()} />
    </div>
  );
}
