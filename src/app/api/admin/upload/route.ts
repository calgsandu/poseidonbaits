import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/helpers";
import { readImageField } from "@/lib/image-upload";
import { rateLimitResponse, requireRateLimit } from "@/lib/rate-limit";


const FOLDER_MAP: Record<string, string> = {
  categories: "poseidon/categories",
  blog: "poseidon/blog",
  gallery: "poseidon/gallery",
  products: "poseidon/products/manual",
  general: "poseidon/general",
};

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

function uploadBuffer(buffer: Buffer, folder: string) {
  return new Promise<UploadApiResponse>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
        transformation: [
          { width: 1600, height: 1600, crop: "limit", quality: "auto:good", fetch_format: "webp" },
        ],
        eager: [
          { raw_transformation: "f_webp,q_auto:good,c_limit,w_480" },
          { raw_transformation: "f_webp,q_auto:good,c_limit,w_1080" },
        ],
        eager_async: true,
      },
      (error, result) => {
        if (error) return reject(error);
        if (!result) return reject(new Error("Cloudinary nu a returnat un rezultat."));
        resolve(result);
      },
    );
    stream.end(buffer);
  });
}

export async function POST(request: Request) {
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

  const formData = await request.formData();
  const folderKey = String(formData.get("folder") ?? "general");
  const folder = FOLDER_MAP[folderKey] ?? FOLDER_MAP.general;

  const image = await readImageField(formData);
  if ("message" in image) {
    return NextResponse.json({ message: image.message }, { status: 400 });
  }
  const { buffer } = image;

  try {
    const result = await uploadBuffer(buffer, folder);
    return NextResponse.json({
      url: result.secure_url,
      publicId: result.public_id,
      width: result.width,
      height: result.height,
    });
  } catch (error) {
    console.error("upload error", error);
    return NextResponse.json(
      { message: "Upload-ul a eșuat." },
      { status: 500 },
    );
  }
}
