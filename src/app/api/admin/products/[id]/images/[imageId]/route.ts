import { v2 as cloudinary } from "cloudinary";
import { and, asc, desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/helpers";
import { db } from "@/lib/db";
import { productImages, products } from "@/lib/db/schema";
import { rateLimitResponse, requireRateLimit } from "@/lib/rate-limit";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string; imageId: string }> },
) {
  const ipLimit = await requireRateLimit("adminWrite", { request });
  if (!ipLimit.success) return rateLimitResponse(ipLimit);

  const currentUser = await requireAdmin();
  const limit = await requireRateLimit("adminWrite", {
    request,
    identifier: `user:${currentUser.session.user.id}`,
  });
  if (!limit.success) return rateLimitResponse(limit);

  const { id, imageId } = await params;

  const [product] = await db
    .select({ id: products.id, slug: products.slug })
    .from(products)
    .where(eq(products.id, id))
    .limit(1);

  if (!product) {
    return NextResponse.json(
      { message: "Produsul nu a fost găsit." },
      { status: 404 },
    );
  }

  const [target] = await db
    .select({
      id: productImages.id,
      publicId: productImages.publicId,
      isPrimary: productImages.isPrimary,
    })
    .from(productImages)
    .where(
      and(
        eq(productImages.productId, product.id),
        eq(productImages.id, imageId),
      ),
    )
    .limit(1);

  if (!target) {
    return NextResponse.json(
      { message: "Imaginea nu a fost găsită." },
      { status: 404 },
    );
  }

  await db.delete(productImages).where(eq(productImages.id, target.id));

  if (target.publicId) {
    try {
      await cloudinary.uploader.destroy(target.publicId, {
        resource_type: "image",
      });
    } catch {
      // ignore Cloudinary cleanup failure — DB row already removed.
    }
  }

  if (target.isPrimary) {
    const [nextPrimary] = await db
      .select({ id: productImages.id })
      .from(productImages)
      .where(eq(productImages.productId, product.id))
      .orderBy(asc(productImages.sortOrder), asc(productImages.id))
      .limit(1);

    if (nextPrimary) {
      await db
        .update(productImages)
        .set({ isPrimary: true, updatedAt: new Date() })
        .where(eq(productImages.id, nextPrimary.id));
    }
  }

  const remaining = await db
    .select({
      id: productImages.id,
      url: productImages.url,
      publicId: productImages.publicId,
      altText: productImages.altText,
      sortOrder: productImages.sortOrder,
      isPrimary: productImages.isPrimary,
    })
    .from(productImages)
    .where(eq(productImages.productId, product.id))
    .orderBy(desc(productImages.isPrimary), asc(productImages.sortOrder));

  revalidatePath("/admin/produse");
  revalidatePath(`/admin/produse/${product.id}`);
  revalidatePath("/magazin");
  revalidatePath(`/magazin/${product.slug}`);

  return NextResponse.json({ images: remaining });
}
