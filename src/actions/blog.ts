"use server";

import { eq } from "drizzle-orm";
import { revalidatePath, updateTag } from "next/cache";
import { db } from "@/lib/db";
import { BLOG_CACHE_TAG } from "@/lib/db/queries";
import { blogPosts } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/auth/helpers";
import { requireRateLimit } from "@/lib/rate-limit";
import {
  blogPostFormSchema,
  type BlogPostFormInput,
} from "@/lib/validations/admin";

type ActionResult<F extends string = string> =
  | { ok: true; message: string; id?: string }
  | { ok: false; message: string; fieldErrors?: Partial<Record<F, string[]>> };

function normalize(input: BlogPostFormInput, authorId: string | null) {
  const isPublished = input.status === "published";
  return {
    title: input.title,
    slug: input.slug,
    excerpt: input.excerpt ? input.excerpt : null,
    content: input.content,
    coverImageUrl: input.coverImageUrl ? input.coverImageUrl : null,
    status: input.status,
    authorId,
    publishedAt: isPublished ? new Date() : null,
    seoTitle: input.seoTitle ? input.seoTitle : null,
    seoDescription: input.seoDescription ? input.seoDescription : null,
  };
}

export async function createBlogPost(
  values: BlogPostFormInput,
): Promise<ActionResult<keyof BlogPostFormInput & string>> {
  const currentUser = await requireAdmin();
  const limit = await requireRateLimit("adminWrite", {
    identifier: `user:${currentUser.session.user.id}`,
  });
  if (!limit.success) return { ok: false, message: limit.message };
  const parsed = blogPostFormSchema.safeParse(values);
  if (!parsed.success) {
    return {
      ok: false,
      fieldErrors: parsed.error.flatten().fieldErrors as Partial<
        Record<keyof BlogPostFormInput & string, string[]>
      >,
      message: "Verifică datele articolului.",
    };
  }
  try {
    const [row] = await db
      .insert(blogPosts)
      .values(normalize(parsed.data, currentUser.session.user.id))
      .returning({ id: blogPosts.id });
    revalidatePath("/admin/blog");
    revalidatePath("/blog");
    revalidatePath("/");
    updateTag(BLOG_CACHE_TAG);
    return { ok: true, id: row.id, message: "Articol creat." };
  } catch (error) {
    console.error(error);
    return { ok: false, message: "Eroare — slug deja folosit?" };
  }
}

export async function updateBlogPost(
  id: string,
  values: BlogPostFormInput,
): Promise<ActionResult<keyof BlogPostFormInput & string>> {
  const currentUser = await requireAdmin();
  const limit = await requireRateLimit("adminWrite", {
    identifier: `user:${currentUser.session.user.id}`,
  });
  if (!limit.success) return { ok: false, message: limit.message };
  const parsed = blogPostFormSchema.safeParse(values);
  if (!parsed.success) {
    return {
      ok: false,
      fieldErrors: parsed.error.flatten().fieldErrors as Partial<
        Record<keyof BlogPostFormInput & string, string[]>
      >,
      message: "Verifică datele articolului.",
    };
  }

  try {
    const existing = await db
      .select({ publishedAt: blogPosts.publishedAt })
      .from(blogPosts)
      .where(eq(blogPosts.id, id))
      .limit(1);

    const normalized = normalize(parsed.data, currentUser.session.user.id);
    const publishedAt =
      parsed.data.status === "published"
        ? existing[0]?.publishedAt ?? new Date()
        : null;

    await db
      .update(blogPosts)
      .set({ ...normalized, publishedAt, updatedAt: new Date() })
      .where(eq(blogPosts.id, id));
    revalidatePath("/admin/blog");
    revalidatePath("/blog");
    revalidatePath("/");
    updateTag(BLOG_CACHE_TAG);
    return { ok: true, message: "Articol actualizat." };
  } catch (error) {
    console.error(error);
    return { ok: false, message: "Eroare la salvare." };
  }
}

export async function deleteBlogPost(
  id: string,
): Promise<{ ok: boolean; message: string }> {
  const currentUser = await requireAdmin();
  const limit = await requireRateLimit("adminWrite", {
    identifier: `user:${currentUser.session.user.id}`,
  });
  if (!limit.success) return { ok: false, message: limit.message };
  try {
    await db.delete(blogPosts).where(eq(blogPosts.id, id));
    revalidatePath("/admin/blog");
    revalidatePath("/blog");
    revalidatePath("/");
    updateTag(BLOG_CACHE_TAG);
    return { ok: true, message: "Articol șters." };
  } catch (error) {
    console.error(error);
    return { ok: false, message: "Eroare la ștergere." };
  }
}
