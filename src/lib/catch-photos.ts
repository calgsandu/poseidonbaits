import { unstable_cache } from "next/cache";
import type { GalleryCatch } from "@/lib/db/queries";

export type CatchPhoto = GalleryCatch & { ratio: number };

const UPLOAD = "/image/upload/";

// A photo never changes shape under the same address, so ask Cloudinary once.
// It throws on failure: only good answers are kept.
const readRatio = unstable_cache(
  async (url: string) => {
    const res = await fetch(url.replace(UPLOAD, `${UPLOAD}fl_getinfo/`), {
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) throw new Error(`Cloudinary ${res.status}`);
    const { output } = (await res.json()) as { output: { width: number; height: number } };
    const ratio = output.width / output.height;
    if (!(ratio > 0)) throw new Error("Cloudinary: no size");
    return ratio;
  },
  ["catch-photo-ratio"],
);

/** Adds the real shape of every photo, so pages can show them uncropped. */
export async function withPhotoShapes(catches: GalleryCatch[]): Promise<CatchPhoto[]> {
  return Promise.all(
    catches.map(async (item) => {
      const known =
        item.imageUrl.startsWith("https://res.cloudinary.com/") && item.imageUrl.includes(UPLOAD);
      const ratio = known ? await readRatio(item.imageUrl).catch(() => 4 / 3) : 4 / 3;
      return { ...item, ratio: Math.min(Math.max(ratio, 0.5), 2.4) };
    }),
  );
}
