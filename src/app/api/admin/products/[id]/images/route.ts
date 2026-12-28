import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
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

const MAX_IMAGES_PER_PRODUCT = 10;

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

async function getProduct(id: string) {
  const [product] = await db
    .select({ id: products.id, name: products.name, slug: products.slug })
    .from(products)
    .where(eq(products.id, id))
    .limit(1);
  return product ?? null;
}

function invalidate(productSlug: string, productId: string) {
  revalidatePath("/admin/produse");
  revalidatePath(`/admin/produse/${productId}`);
  revalidatePath("/magazin");
  revalidatePath(`/magazin/${productSlug}`);
  revalidatePath("/");
  revalidateTag(PRODUCTS_CACHE_TAG, "max");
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
  const product = await getProduct(id);
  if (!product) {
    return NextResponse.json(
      { message: "Produsul nu a fost găsit." },
      { status: 404 },
    );
  }

  const existingCount = await db
    .select({ id: productImages.id })
    .from(productImages)
    .where(eq(productImages.productId, product.id));

  if (existingCount.length >= MAX_IMAGES_PER_PRODUCT) {
    return NextResponse.json(
      { message: `Maxim ${MAX_IMAGES_PER_PRODUCT} imagini per produs.` },
      { status: 400 },
    );
  }

  const formData = await request.formData();

  const image = await readImageField(formData);
  if ("message" in image) {
    return NextResponse.json({ message: image.message }, { status: 400 });
  }
  const { buffer } = image;
  const removeBackground = formData.get("removeBackground") === "true";
  const publicId = `${product.slug}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;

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

  const nextSortOrder = existingCount.length;
  const isFirst = existingCount.length === 0;

  const [created] = await db
    .insert(productImages)
    .values({
      productId: product.id,
      url: uploaded.secure_url,
      publicId: uploaded.public_id,
      altText: product.name,
      sortOrder: nextSortOrder,
      isPrimary: isFirst,
    })
    .returning({
      id: productImages.id,
      url: productImages.url,
      publicId: productImages.publicId,
      altText: productImages.altText,
      sortOrder: productImages.sortOrder,
      isPrimary: productImages.isPrimary,
    });

  invalidate(product.slug, product.id);

  return NextResponse.json({ image: created });
}

const patchSchema = z.object({
  order: z
    .array(
      z.object({
        id: z.string().uuid(),
        sortOrder: z.number().int().min(0).max(99),
        isPrimary: z.boolean(),
      }),
    )
    .min(1)
    .max(MAX_IMAGES_PER_PRODUCT),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const ipLimit = await requireRateLimit("adminWrite", { request });
  if (!ipLimit.success) return rateLimitResponse(ipLimit);

  const currentUser = await requireAdmin();
  const limit = await requireRateLimit("adminWrite", {
    request,
    identifier: `user:${currentUser.session.user.id}`,
  });
  if (!limit.success) return rateLimitResponse(limit);

  const { id } = await params;
  const product = await getProduct(id);
  if (!product) {
    return NextResponse.json(
      { message: "Produsul nu a fost găsit." },
      { status: 404 },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: "Date invalide." },
      { status: 400 },
    );
  }

  const ids = parsed.data.order.map((o) => o.id);
  const existing = await db
    .select({ id: productImages.id })
    .from(productImages)
    .where(
      and(
        eq(productImages.productId, product.id),
        inArray(productImages.id, ids),
      ),
    );

  if (existing.length !== ids.length) {
    return NextResponse.json(
      { message: "Imagini necunoscute." },
      { status: 400 },
    );
  }

  const primaries = parsed.data.order.filter((o) => o.isPrimary);
  if (primaries.length !== 1) {
    return NextResponse.json(
      { message: "Exact o imagine principală." },
      { status: 400 },
    );
  }

  const now = new Date();
  await Promise.all(
    parsed.data.order.map((o) =>
      db
        .update(productImages)
        .set({
          sortOrder: o.sortOrder,
          isPrimary: o.isPrimary,
          updatedAt: now,
        })
        .where(eq(productImages.id, o.id)),
    ),
  );

  const updated = await db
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

  invalidate(product.slug, product.id);

  return NextResponse.json({ images: updated });
}
