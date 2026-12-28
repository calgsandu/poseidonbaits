import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";
import { and, desc, eq, ne } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/helpers";
import {
  BG_REMOVAL_ERROR_MESSAGE,
  waitForBackgroundRemoval,
  type CloudinaryAsset,
} from "@/lib/bg-removal";
import { db } from "@/lib/db";
import { PRODUCTS_CACHE_TAG } from "@/lib/db/queries";
import { productImages, products } from "@/lib/db/schema";
import { readImageField } from "@/lib/image-upload";
import { rateLimitResponse, requireRateLimit } from "@/lib/rate-limit";

// AI background removal poate dura 10-30s (upload + polling).
export const maxDuration = 60;


cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

function uploadImage(buffer: Buffer, publicId: string, removeBackground: boolean) {
  return new Promise<UploadApiResponse>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "poseidon/products/manual",
        public_id: publicId,
        overwrite: true,
        resource_type: "image",
        transformation: [
          {
            width: 1600,
            height: 1600,
            crop: "limit",
            quality: "auto:good",
            ...(removeBackground ? {} : { fetch_format: "webp" }),
          },
        ],
        ...(removeBackground
          ? { background_removal: "cloudinary_ai" }
          : {
              eager: [
                { raw_transformation: "f_webp,q_auto:good,c_limit,w_480" },
                { raw_transformation: "f_webp,q_auto:good,c_limit,w_1080" },
              ],
              eager_async: true,
            }),
      },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }
        if (!result) {
          reject(new Error("Cloudinary nu a returnat un rezultat."));
          return;
        }
        resolve(result);
      },
    );
    stream.end(buffer);
  });
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const ipLimit = await requireRateLimit("adminUpload", { request });
  if (!ipLimit.success) return rateLimitResponse(ipLimit);

  const currentUser = await requireAdmin();
  const limit = await requireRateLimit("adminUpload", {
    request,
    identifier: `user:${currentUser.session.user.id}`,
  });
  if (!limit.success) return rateLimitResponse(limit);

  if (
    !process.env.CLOUDINARY_CLOUD_NAME ||
    !process.env.CLOUDINARY_API_KEY ||
    !process.env.CLOUDINARY_API_SECRET
  ) {
    return NextResponse.json(
      { message: "Cloudinary nu este configurat." },
      { status: 500 },
    );
  }

  const { id } = await params;
  const [product] = await db
    .select({
      id: products.id,
      name: products.name,
      slug: products.slug,
    })
    .from(products)
    .where(eq(products.id, id))
    .limit(1);

  if (!product) {
    return NextResponse.json(
      { message: "Produsul nu a fost găsit." },
      { status: 404 },
    );
  }

  const formData = await request.formData();

  const image = await readImageField(formData);
  if ("message" in image) {
    return NextResponse.json({ message: image.message }, { status: 400 });
  }
  const { buffer } = image;
  const removeBackground = formData.get("removeBackground") === "true";
  const publicId = `${product.slug}-${Date.now().toString(36)}`;

  let uploaded: CloudinaryAsset;
  try {
    uploaded = await uploadImage(buffer, publicId, removeBackground);
    if (removeBackground) {
      uploaded = await waitForBackgroundRemoval(uploaded.public_id);
    }
  } catch (error) {
    console.error("product image upload error", error);
    return NextResponse.json(
      { message: removeBackground ? BG_REMOVAL_ERROR_MESSAGE : "Upload-ul a eșuat." },
      { status: 500 },
    );
  }

  const [primaryImage] = await db
    .select({ id: productImages.id })
    .from(productImages)
    .where(eq(productImages.productId, product.id))
    .orderBy(desc(productImages.isPrimary), productImages.sortOrder)
    .limit(1);

  let primaryImageId = primaryImage?.id;

  if (primaryImage) {
    await db
      .update(productImages)
      .set({
        url: uploaded.secure_url,
        publicId: uploaded.public_id,
        altText: product.name,
        sortOrder: 0,
        isPrimary: true,
        updatedAt: new Date(),
      })
      .where(eq(productImages.id, primaryImage.id));
  } else {
    const [createdImage] = await db.insert(productImages).values({
      productId: product.id,
      url: uploaded.secure_url,
      publicId: uploaded.public_id,
      altText: product.name,
      sortOrder: 0,
      isPrimary: true,
    }).returning({ id: productImages.id });
    primaryImageId = createdImage.id;
  }

  if (primaryImageId) {
    await db
      .update(productImages)
      .set({ isPrimary: false, updatedAt: new Date() })
      .where(
        and(
          eq(productImages.productId, product.id),
          ne(productImages.id, primaryImageId),
        ),
      );
  }

  revalidatePath("/admin/produse");
  revalidatePath(`/admin/produse/${product.id}`);
  revalidatePath("/magazin");
  revalidatePath(`/magazin/${product.slug}`);
  revalidatePath("/");
  revalidateTag(PRODUCTS_CACHE_TAG, "max");

  return NextResponse.json({
    image: {
      url: uploaded.secure_url,
      publicId: uploaded.public_id,
      altText: product.name,
    },
  });
}
