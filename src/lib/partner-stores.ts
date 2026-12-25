import { z } from "zod";

// The stores on the "Magazine partenere" page. The intro text is a normal site
// page (see site-pages.ts); these blocks do not fit in rich text.
export const partnerStoresSchema = z
  .array(
    z.object({
      // Made in the admin form, so a block keeps its photo when it is moved.
      id: z.string().min(1).max(50),
      image: z.url("Poza nu are o adresă validă.").nullable(),
      name: z
        .string()
        .trim()
        .min(1, "Completează titlul la fiecare magazin.")
        .max(150, "Titlul magazinului este prea lung."),
      address: z.string().trim().max(500, "Adresa este prea lungă."),
      contact: z.string().trim().max(500, "Contactul este prea lung."),
    }),
  )
  .max(100, "Poți adăuga cel mult 100 de magazine.");

export type PartnerStore = z.infer<typeof partnerStoresSchema>[number];

/** Reads the saved JSON; a missing or damaged value means no stores. */
export function parsePartnerStores(
  value: string | null | undefined,
): PartnerStore[] {
  if (!value) return [];
  try {
    return partnerStoresSchema.parse(JSON.parse(value));
  } catch (error) {
    console.error("[partner-stores] saved value is invalid", error);
    return [];
  }
}

/** Link for a contact line that is only a phone, an email or a web address. */
export function contactHref(line: string): string | null {
  const text = line.trim();
  if (/^\+?[\d\s().-]{6,}$/.test(text)) return `tel:${text.replace(/[^\d+]/g, "")}`;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) return `mailto:${text}`;
  if (/^https?:\/\/\S+$/i.test(text)) return text;
  return null;
}
