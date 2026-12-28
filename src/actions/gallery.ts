"use server";

import { eq } from "drizzle-orm";
import { revalidatePath, updateTag } from "next/cache";
import { db } from "@/lib/db";
import { CATCHES_CACHE_TAG } from "@/lib/db/queries";
import { catchesGallery } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/auth/helpers";
import { requireRateLimit } from "@/lib/rate-limit";
import {
  catchFormSchema,
  type CatchFormInput,
} from "@/lib/validations/admin";

type Result = { ok: true; message: string; id?: string } | { ok: false; message: string };

function normalize(input: CatchFormInput) {
  return {
    imageUrl: input.imageUrl,
    imagePublicId: input.imagePublicId,
    fishType: input.fishType ? input.fishType : null,
    weight: input.weight ? input.weight : null,
    description: input.description ? input.description : null,
    caughtBy: input.caughtBy ? input.caughtBy : null,
    caughtAt: input.caughtAt ? input.caughtAt : null,
    location: input.location ? input.location : null,
    isFeatured: input.isFeatured ?? false,
    sortOrder: input.sortOrder ?? 0,
  };
}

export async function createCatch(values: CatchFormInput): Promise<Result> {
  const currentUser = await requireAdmin();
  const limit = await requireRateLimit("adminWrite", {
    identifier: `user:${currentUser.session.user.id}`,
  });
  if (!limit.success) return { ok: false, message: limit.message };
  const parsed = catchFormSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, message: "Verifică datele." };
  }
  try {
    const [row] = await db
      .insert(catchesGallery)
      .values(normalize(parsed.data))
      .returning({ id: catchesGallery.id });
    revalidatePath("/admin/galerie");
    revalidatePath("/capturi");
    revalidatePath("/");
    updateTag(CATCHES_CACHE_TAG);
    return { ok: true, id: row.id, message: "Captură adăugată." };
  } catch (error) {
    console.error(error);
    return { ok: false, message: "Eroare la salvare." };
  }
}

export async function updateCatch(
  id: string,
  values: CatchFormInput,
): Promise<Result> {
  const currentUser = await requireAdmin();
  const limit = await requireRateLimit("adminWrite", {
    identifier: `user:${currentUser.session.user.id}`,
  });
  if (!limit.success) return { ok: false, message: limit.message };
  const parsed = catchFormSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, message: "Verifică datele." };
  }
  try {
    await db
      .update(catchesGallery)
      .set({ ...normalize(parsed.data), updatedAt: new Date() })
      .where(eq(catchesGallery.id, id));
    revalidatePath("/admin/galerie");
    revalidatePath("/capturi");
    revalidatePath("/");
    updateTag(CATCHES_CACHE_TAG);
    return { ok: true, message: "Captură actualizată." };
  } catch (error) {
    console.error(error);
    return { ok: false, message: "Eroare la salvare." };
  }
}

export async function deleteCatch(id: string): Promise<Result> {
  const currentUser = await requireAdmin();
  const limit = await requireRateLimit("adminWrite", {
    identifier: `user:${currentUser.session.user.id}`,
  });
  if (!limit.success) return { ok: false, message: limit.message };
  try {
    await db.delete(catchesGallery).where(eq(catchesGallery.id, id));
    revalidatePath("/admin/galerie");
    revalidatePath("/capturi");
    revalidatePath("/");
    updateTag(CATCHES_CACHE_TAG);
    return { ok: true, message: "Captură ștearsă." };
  } catch (error) {
    console.error(error);
    return { ok: false, message: "Eroare la ștergere." };
  }
}
