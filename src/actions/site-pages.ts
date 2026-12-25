"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth/helpers";
import { db } from "@/lib/db";
import { siteSettings } from "@/lib/db/schema";
import {
  ABOUT_EXTRAS_KEY,
  noticeKey,
  PAGE_NOTICES_CACHE_TAG,
  pageKey,
  PARTNER_STORES_KEY,
} from "@/lib/db/site-pages";
import { requireRateLimit } from "@/lib/rate-limit";
import {
  sitePageFormSchema,
  type SitePageFormInput,
} from "@/lib/validations/admin";

function upsertRow(key: string, value: string, updatedAt: Date) {
  return db
    .insert(siteSettings)
    .values({ key, value, updatedAt })
    .onConflictDoUpdate({
      target: siteSettings.key,
      set: { value, updatedAt },
    });
}

export async function saveSitePage(
  values: SitePageFormInput,
): Promise<{ ok: boolean; message: string }> {
  const currentUser = await requireAdmin();
  const limit = await requireRateLimit("adminWrite", {
    identifier: `user:${currentUser.session.user.id}`,
  });
  if (!limit.success) return { ok: false, message: limit.message };
  const parsed = sitePageFormSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0].message };
  }

  const { slug, content, announce, about, stores } = parsed.data;
  const now = new Date();

  try {
    await db.batch([
      upsertRow(pageKey(slug), content, now),
      ...(about && slug === "despre-noi"
        ? [upsertRow(ABOUT_EXTRAS_KEY, JSON.stringify(about), now)]
        : []),
      ...(stores && slug === "magazine-partenere"
        ? [upsertRow(PARTNER_STORES_KEY, JSON.stringify(stores), now)]
        : []),
      ...(announce
        ? [upsertRow(noticeKey(slug), now.toISOString(), now)]
        : []),
    ]);
    if (announce) updateTag(PAGE_NOTICES_CACHE_TAG);
    revalidatePath(`/${slug}`);
    revalidatePath("/admin/pagini");
    return {
      ok: true,
      message: announce
        ? "Pagina a fost salvată. Clienții vor vedea anunțul."
        : "Pagina a fost salvată.",
    };
  } catch (error) {
    console.error(error);
    return { ok: false, message: "Eroare la salvare." };
  }
}
