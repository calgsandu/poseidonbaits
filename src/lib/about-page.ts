import "server-only";

import { eq } from "drizzle-orm";
import { SITE } from "@/lib/constants";
import { db } from "@/lib/db";
import { siteSettings } from "@/lib/db/schema";

// Stored in site_settings: one text does not need a table of its own.
export const ABOUT_SETTING_KEY = "page_despre_noi";

// Shown until the admin saves their own text.
const DEFAULT_ABOUT = [
  `${SITE.legalName} este un magazin online de nadă pentru pescuit profesional și amator, din ${SITE.address}.`,
  "",
  "Produsele noastre sunt testate în regim de competiție.",
].join("\n");

export async function getAboutContent(): Promise<string> {
  const [row] = await db
    .select({ value: siteSettings.value })
    .from(siteSettings)
    .where(eq(siteSettings.key, ABOUT_SETTING_KEY))
    .limit(1);
  return row?.value || DEFAULT_ABOUT;
}
