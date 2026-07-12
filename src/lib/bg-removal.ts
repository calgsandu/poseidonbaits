import { v2 as cloudinary } from "cloudinary";

// Se bazează pe cloudinary.config() deja apelat de ruta care importă
// (clientul v2 e singleton partajat).

export type CloudinaryAsset = {
  secure_url: string;
  public_id: string;
  width: number;
  height: number;
};

type ResourceWithInfo = CloudinaryAsset & {
  info?: { background_removal?: { cloudinary_ai?: { status?: string } } };
};

// Cloudinary AI background removal rulează async după upload și suprascrie
// asset-ul. Facem polling până termină ca URL-ul salvat (și preview-ul din
// admin) să arate direct decupajul. Cost: 75 transformări per imagine
// (~0.075 credite) — vezi cloudinary.com/documentation/transformation_counts.
export async function waitForBackgroundRemoval(
  publicId: string,
  timeoutMs = 50_000,
): Promise<CloudinaryAsset> {
  const start = Date.now();
  for (;;) {
    await new Promise((resolve) => setTimeout(resolve, 2000));
    const resource = (await cloudinary.api.resource(publicId)) as ResourceWithInfo;
    const status = resource.info?.background_removal?.cloudinary_ai?.status;
    if (status === "complete") return resource;
    if (status === "failed") {
      throw new Error("Eliminarea fundalului a eșuat pentru această imagine.");
    }
    if (Date.now() - start > timeoutMs) {
      throw new Error("Eliminarea fundalului durează prea mult. Încearcă din nou.");
    }
  }
}

export const BG_REMOVAL_ERROR_MESSAGE =
  "Eliminarea fundalului a eșuat. Debifează opțiunea și încearcă din nou.";
