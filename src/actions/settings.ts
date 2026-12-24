"use server";

import { eq } from "drizzle-orm";
import { revalidatePath, updateTag } from "next/cache";
import { db } from "@/lib/db";
import { SHIPPING_CACHE_TAG } from "@/lib/db/queries";
import { siteSettings } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/auth/helpers";
import { requireRateLimit } from "@/lib/rate-limit";
import { isShippingSetting, parseShippingAmount } from "@/lib/shipping";
import { ABOUT_SETTING_KEY } from "@/lib/about-page";
import {
  richTextSchema,
  settingUpdateSchema,
  type SettingUpdateInput,
} from "@/lib/validations/admin";

type Result = { ok: boolean; message: string };

export async function upsertSetting(
  values: SettingUpdateInput,
): Promise<Result> {
  const currentUser = await requireAdmin();
  const limit = await requireRateLimit("adminWrite", {
    identifier: `user:${currentUser.session.user.id}`,
  });
  if (!limit.success) return { ok: false, message: limit.message };
  const parsed = settingUpdateSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, message: "Date invalide." };
  }

  const { key, value, type } = parsed.data;

  // An unusable price would be ignored silently, and customers charged another one.
  if (isShippingSetting(key) && parseShippingAmount(value) === null) {
    return { ok: false, message: "Scrie un preț în lei, de exemplu 50 sau 49.99." };
  }
  if (type === "number" && value.trim() && Number.isNaN(Number(value))) {
    return { ok: false, message: "Valoarea trebuie să fie un număr." };
  }
  if (type === "boolean" && !["true", "false"].includes(value.trim())) {
    return { ok: false, message: "Valoarea trebuie să fie true sau false." };
  }
  if (type === "json" && value.trim()) {
    try {
      JSON.parse(value);
    } catch {
      return { ok: false, message: "Valoare JSON invalidă." };
    }
  }

  try {
    await db
      .insert(siteSettings)
      .values({ key, value, type })
      .onConflictDoUpdate({
        target: siteSettings.key,
        set: { value, type, updatedAt: new Date() },
      });
    if (isShippingSetting(key)) updateTag(SHIPPING_CACHE_TAG);
    revalidatePath("/admin/setari");
    revalidatePath("/");
    return { ok: true, message: "Setare salvată." };
  } catch (error) {
    console.error(error);
    return { ok: false, message: "Eroare la salvare." };
  }
}

export async function saveAboutPage(content: string): Promise<Result> {
  const currentUser = await requireAdmin();
  const limit = await requireRateLimit("adminWrite", {
    identifier: `user:${currentUser.session.user.id}`,
  });
  if (!limit.success) return { ok: false, message: limit.message };
  const parsed = richTextSchema.min(1, "Scrie un text.").safeParse(content);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0].message };
  }

  try {
    await db
      .insert(siteSettings)
      .values({ key: ABOUT_SETTING_KEY, value: parsed.data })
      .onConflictDoUpdate({
        target: siteSettings.key,
        set: { value: parsed.data, updatedAt: new Date() },
      });
    revalidatePath("/despre-noi");
    return { ok: true, message: "Pagina a fost salvată." };
  } catch (error) {
    console.error(error);
    return { ok: false, message: "Eroare la salvare." };
  }
}

export async function deleteSetting(key: string): Promise<Result> {
  const currentUser = await requireAdmin();
  const limit = await requireRateLimit("adminWrite", {
    identifier: `user:${currentUser.session.user.id}`,
  });
  if (!limit.success) return { ok: false, message: limit.message };
  try {
    await db.delete(siteSettings).where(eq(siteSettings.key, key));
    if (isShippingSetting(key)) updateTag(SHIPPING_CACHE_TAG);
    revalidatePath("/admin/setari");
    revalidatePath("/");
    return { ok: true, message: "Setare ștearsă." };
  } catch (error) {
    console.error(error);
    return { ok: false, message: "Eroare la ștergere." };
  }
}
