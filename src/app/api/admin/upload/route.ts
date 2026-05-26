import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/helpers";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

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
        transformation: [{ quality: "auto", fetch_format: "auto" }],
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
  await requireAdmin();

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
  const file = formData.get("image");
  const folderKey = String(formData.get("folder") ?? "general");
  const folder = FOLDER_MAP[folderKey] ?? FOLDER_MAP.general;

  if (!(file instanceof File)) {
    return NextResponse.json(
      { message: "Alege o imagine validă." },
      { status: 400 },
    );
  }

  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return NextResponse.json(
      { message: "Format invalid. Acceptăm JPG, PNG sau WEBP." },
      { status: 400 },
    );
  }

  if (file.size > MAX_IMAGE_SIZE) {
    return NextResponse.json(
      { message: "Imaginea trebuie să fie mai mică de 5MB." },
      { status: 400 },
    );
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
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
