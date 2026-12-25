import { requireAdmin } from "@/lib/auth/helpers";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { blogPosts } from "@/lib/db/schema";
import { BlogPostForm } from "@/components/admin/blog-form";
import { Card, PageHeader } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function EditBlogPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const [row] = await db
    .select()
    .from(blogPosts)
    .where(eq(blogPosts.id, id))
    .limit(1);
  if (!row) notFound();

  return (
    <div>
      <PageHeader
        title={row.title}
        description="Editează articolul."
      />
      <Card>
        <BlogPostForm
          mode="edit"
          id={row.id}
          initialValues={{
            title: row.title,
            slug: row.slug,
            excerpt: row.excerpt ?? "",
            content: row.content,
            coverImageUrl: row.coverImageUrl ?? "",
            status: row.status,
            seoTitle: row.seoTitle ?? "",
            seoDescription: row.seoDescription ?? "",
          }}
        />
      </Card>
    </div>
  );
}
