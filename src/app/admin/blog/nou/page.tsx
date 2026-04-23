import { BlogPostForm } from "@/components/admin/blog-form";
import { Card, PageHeader } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default function NewBlogPostPage() {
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
