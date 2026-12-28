"use server";

import { sql } from "drizzle-orm";
import { revalidatePath, updateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth/helpers";
import { db } from "@/lib/db";
import { SETTINGS_CACHE_TAG } from "@/lib/db/queries";
import { siteSettings } from "@/lib/db/schema";
import { requireRateLimit } from "@/lib/rate-limit";
import { parseShippingAmount, SHIPPING_SETTING_KEYS } from "@/lib/shipping";
import { parseSocialLink, SOCIAL_NETWORKS } from "@/lib/social-links";
import { settingsSchema, type SettingsInput } from "@/lib/validations/admin";

type Result = { ok: boolean; message: string; fieldErrors?: Record<string, string> };

/** Saves the whole Setări form. Only the settings the site reads can be written. */
export async function saveSettings(input: SettingsInput): Promise<Result> {
  const currentUser = await requireAdmin();
  const limit = await requireRateLimit("adminWrite", {
    identifier: `user:${currentUser.session.user.id}`,
  });
  if (!limit.success) return { ok: false, message: limit.message };
  const parsed = settingsSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Date invalide." };

  const rows: (typeof siteSettings.$inferInsert)[] = [];
  const fieldErrors: Record<string, string> = {};

  // An unusable price would be ignored silently, and customers charged another one.
  for (const key of Object.values(SHIPPING_SETTING_KEYS)) {
    const amount = parseShippingAmount(parsed.data[key].replace(",", "."));
    if (amount === null) fieldErrors[key] = "Scrie un preț în lei, de exemplu 50 sau 49,99.";
    else rows.push({ key, value: String(amount), type: "number" });
  }
  for (const { key, example } of SOCIAL_NETWORKS) {
    const link = parseSocialLink(parsed.data[key]);
    if (link === null) fieldErrors[key] = `Scrie adresa paginii, de exemplu ${example}.`;
    else rows.push({ key, value: link, type: "string" });
  }
  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, message: "Nu s-a salvat. Verifică ce e scris cu roșu.", fieldErrors };
  }

  try {
    await db
      .insert(siteSettings)
      .values(rows)
      .onConflictDoUpdate({
        target: siteSettings.key,
        set: { value: sql`excluded.value`, type: sql`excluded.type`, updatedAt: new Date() },
      });
    updateTag(SETTINGS_CACHE_TAG);
    revalidatePath("/", "layout");
    return { ok: true, message: "Salvat. Se vede deja pe site." };
  } catch (error) {
    console.error(error);
    return { ok: false, message: "Nu s-a salvat. Încearcă din nou." };
  }
}
