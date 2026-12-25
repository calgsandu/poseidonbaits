import { requireAdmin } from "@/lib/auth/helpers";
import { notFound } from "next/navigation";
import { SitePageForm } from "@/components/admin/site-page-form";
import { PageHeader } from "@/components/admin/ui";
import { getAboutExtras, getPartnerStores, getSitePage } from "@/lib/db/site-pages";
import { findSitePage } from "@/lib/site-pages";

export const dynamic = "force-dynamic";

export default async function AdminSitePagePage({
  params,
}: {
  params: Promise<{ page: string }>;
}) {
  await requireAdmin();
  const page = findSitePage((await params).page);
  if (!page) notFound();
  const [{ content }, about, stores] = await Promise.all([
    getSitePage(page.slug),
    page.slug === "despre-noi" ? getAboutExtras() : undefined,
    page.slug === "magazine-partenere" ? getPartnerStores() : undefined,
  ]);

  return (
    <div>
      <PageHeader
        title={page.title}
        description={`Textul paginii /${page.slug} de pe site.`}
      />
      <SitePageForm
        key={page.slug}
        page={page}
        initialContent={content}
        initialAbout={about}
        initialStores={stores}
      />
    </div>
  );
}
