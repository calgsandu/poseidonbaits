import type { MetadataRoute } from "next";
import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { blogPosts, categories, products } from "@/lib/db/schema";
import { absoluteUrl } from "@/lib/seo";

const STATIC_ROUTES: Array<{
  path: string;
  priority: number;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
}> = [
  { path: "/", priority: 1, changeFrequency: "daily" },
  { path: "/magazin", priority: 0.9, changeFrequency: "daily" },
  { path: "/blog", priority: 0.7, changeFrequency: "weekly" },
  { path: "/despre-noi", priority: 0.5, changeFrequency: "monthly" },
  { path: "/livrare", priority: 0.4, changeFrequency: "monthly" },
  { path: "/retururi", priority: 0.4, changeFrequency: "monthly" },
  { path: "/termeni-si-conditii", priority: 0.3, changeFrequency: "monthly" },
  {
    path: "/politica-de-confidentialitate",
    priority: 0.3,
    changeFrequency: "monthly",
  },
  { path: "/politica-cookies", priority: 0.3, changeFrequency: "monthly" },
];

export const revalidate = 3600;

function entry(
  path: string,
  options: {
    lastModified?: Date;
    priority: number;
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  },
): MetadataRoute.Sitemap[number] {
  return {
    url: absoluteUrl(path),
    lastModified: options.lastModified ?? new Date(),
    changeFrequency: options.changeFrequency,
    priority: options.priority,
  };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticEntries = STATIC_ROUTES.map((route) =>
    entry(route.path, {
      priority: route.priority,
      changeFrequency: route.changeFrequency,
    }),
  );

  try {
    const [productRows, categoryRows, blogRows] = await Promise.all([
      db
        .select({
          slug: products.slug,
          updatedAt: products.updatedAt,
        })
        .from(products)
        .where(eq(products.isActive, true))
        .orderBy(desc(products.updatedAt)),
      db
        .select({
          slug: categories.slug,
          updatedAt: categories.updatedAt,
        })
        .from(categories)
        .where(eq(categories.isVisible, true))
        .orderBy(asc(categories.sortOrder), asc(categories.name)),
      db
        .select({
          slug: blogPosts.slug,
          updatedAt: blogPosts.updatedAt,
          publishedAt: blogPosts.publishedAt,
        })
        .from(blogPosts)
        .where(eq(blogPosts.status, "published"))
        .orderBy(desc(blogPosts.publishedAt), desc(blogPosts.createdAt)),
    ]);

    return [
      ...staticEntries,
      ...categoryRows.map((category) =>
        entry(`/categorie/${category.slug}`, {
          lastModified: category.updatedAt,
          priority: 0.75,
          changeFrequency: "weekly",
        }),
      ),
      ...productRows.map((product) =>
        entry(`/magazin/${product.slug}`, {
          lastModified: product.updatedAt,
          priority: 0.85,
          changeFrequency: "weekly",
        }),
      ),
      ...blogRows.map((post) =>
        entry(`/blog/${post.slug}`, {
          lastModified: post.updatedAt ?? post.publishedAt ?? undefined,
          priority: 0.65,
          changeFrequency: "monthly",
        }),
      ),
    ];
  } catch (error) {
    console.error("[seo] sitemap dynamic entries failed", error);
    return staticEntries;
  }
}
