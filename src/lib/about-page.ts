import { z } from "zod";

// Photos and timeline of the "Despre noi" page. The text itself is a normal
// site page (see site-pages.ts); these parts do not fit in rich text.
export const aboutExtrasSchema = z.object({
  photos: z
    .array(
      z.object({
        url: z.url("Poza nu are o adresă validă."),
        width: z.number().int().positive(),
        height: z.number().int().positive(),
        caption: z.string().trim().max(200, "Textul de sub poză este prea lung."),
      }),
    )
    .max(20, "Poți adăuga cel mult 20 de poze."),
  timelineTitle: z
    .string()
    .trim()
    .max(100, "Titlul cronologiei este prea lung."),
  timeline: z
    .array(
      z
        .object({
          year: z
            .string()
            .trim()
            .min(1, "Completează anul la fiecare moment din cronologie.")
            .max(30, "Anul este prea lung."),
          title: z.string().trim().max(150, "Titlul din cronologie este prea lung."),
          text: z.string().trim().max(1000, "Textul din cronologie este prea lung."),
          photoUrl: z.url("Poza nu are o adresă validă.").optional(),
        })
        .refine((entry) => entry.title || entry.text, {
          message: "Scrie un titlu sau un text la fiecare moment din cronologie.",
        }),
    )
    .max(50, "Poți adăuga cel mult 50 de momente."),
});

export type AboutExtras = z.infer<typeof aboutExtrasSchema>;
export type AboutPhoto = AboutExtras["photos"][number];
export type TimelineEntry = AboutExtras["timeline"][number];

// Shown until the admin saves their own version. Every word is copied from the
// "Despre noi" text (about-page.test.ts checks it): never write new text here.
export const DEFAULT_ABOUT_EXTRAS: AboutExtras = {
  photos: [],
  timelineTitle: "Cronologia noastră",
  timeline: [
    {
      year: "2015",
      title: "Cum a început",
      text: "Totul a pornit în 2015, dintr-o nevoie simplă: voiam o nadă în care să avem încredere atunci când stăm pe baltă.",
    },
    {
      year: "2020",
      title: "Locul 1 și Big Fish",
      text: "Închiderea sezonului, Văsieni",
    },
    { year: "2021", title: "Vicecampioni ai Moldovei", text: "" },
    {
      year: "2023",
      title: "",
      text: "Locul 1 și Big Fish, Cupa GoldCarp, Văsieni\nLocul 1 pe sector, Cupa Internațională Potaissa\nLocul 1, Cupa Sportex",
    },
    {
      year: "2024",
      title: "",
      text: "Locul 1, Boiles Special Cup, Hermes Periș\nLocul 1, sector B, Cupa Prieteniei, Carp Arena Cărpănoaia 2\nLocul 1, Cupa Rezistenței, Doripesco",
    },
    {
      year: "2025",
      title: "Locul 1 pe sector",
      text: "Cupa Rezistenței, Brădeni",
    },
    {
      year: "2026",
      title: "Locul 2",
      text: "Individual Cup Carpologia",
    },
  ],
};

/** Reads the saved JSON; a missing or damaged value falls back to the default. */
export function parseAboutExtras(value: string | null | undefined): AboutExtras {
  if (!value) return DEFAULT_ABOUT_EXTRAS;
  try {
    return aboutExtrasSchema.parse(JSON.parse(value));
  } catch (error) {
    console.error("[about-page] saved value is invalid", error);
    return DEFAULT_ABOUT_EXTRAS;
  }
}
