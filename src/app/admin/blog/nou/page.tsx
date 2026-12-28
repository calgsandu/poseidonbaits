import { requireAdmin } from "@/lib/auth/helpers";
import { BlogPostForm } from "@/components/admin/blog-form";
import { PageHeader } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function NewBlogPostPage() {
  await requireAdmin();
  return (
    <div>
      <PageHeader
        title="Articol nou"
      />
      <BlogPostForm mode="create" initialValues={{}} />
    </div>
  );
}
