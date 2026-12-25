import { requireAdmin } from "@/lib/auth/helpers";
import { BlogPostForm } from "@/components/admin/blog-form";
import { Card, PageHeader } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function NewBlogPostPage() {
  await requireAdmin();
  return (
    <div>
      <PageHeader
        title="Articol nou"
        description="Creează un articol nou pentru blog."
      />
      <Card>
        <BlogPostForm mode="create" initialValues={{}} />
      </Card>
    </div>
  );
}
