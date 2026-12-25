import "server-only";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

/** The bytes decide: the browser can claim any Content-Type. */
function isRealImage(buffer: Buffer): boolean {
  const isJpeg = buffer.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]));
  const isPng = buffer
    .subarray(0, 8)
    .equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const isWebp =
    buffer.toString("latin1", 0, 4) === "RIFF" &&
    buffer.toString("latin1", 8, 12) === "WEBP";
  return isJpeg || isPng || isWebp;
}

export async function readImageField(
  formData: FormData,
): Promise<{ buffer: Buffer } | { message: string }> {
  const file = formData.get("image");
  if (!(file instanceof File)) return { message: "Alege o imagine validă." };
  if (file.size > MAX_IMAGE_SIZE) {
    return { message: "Imaginea trebuie să fie mai mică de 5MB." };
  }
  const buffer = Buffer.from(await file.arrayBuffer());
  if (!isRealImage(buffer)) {
    return { message: "Format invalid. Acceptăm JPG, PNG sau WEBP." };
  }
  return { buffer };
}
