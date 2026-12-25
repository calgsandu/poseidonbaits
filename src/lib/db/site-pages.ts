import { eq, like } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { parseAboutExtras, type AboutExtras } from "@/lib/about-page";
import { parsePartnerStores, type PartnerStore } from "@/lib/partner-stores";
import { getSitePageDefaults } from "@/lib/site-page-defaults";
import {
  dropExpiredNotices,
  SITE_PAGES,
  type PageNotice,
  type SitePageSlug,
} from "@/lib/site-pages";
import { db } from "./index";
import { getShippingRates } from "./queries";
import { siteSettings } from "./schema";

// Page texts and notices are site_settings rows: a handful of values does not
// need tables of its own.
const PAGE_PREFIX = "page_";
const NOTICE_PREFIX = "page_notice_";

export const PAGE_NOTICES_CACHE_TAG = "page-notices";

const toKey = (prefix: string, slug: string) => prefix + slug.replaceAll("-", "_");
export const pageKey = (slug: SitePageSlug) => toKey(PAGE_PREFIX, slug);
export const noticeKey = (slug: SitePageSlug) => toKey(NOTICE_PREFIX, slug);

/** Matches every row above, for hiding them from the raw settings editor. */
export const PAGE_KEYS_PATTERN = `${PAGE_PREFIX}%`;

export async function getSitePage(slug: SitePageSlug) {
  const [row] = await db
    .select({ value: siteSettings.value, updatedAt: siteSettings.updatedAt })
    .from(siteSettings)
    .where(eq(siteSettings.key, pageKey(slug)))
    .limit(1);
  return {
    content: row?.value || getSitePageDefaults(await getShippingRates())[slug],
    updatedAt: row?.updatedAt ?? null,
  };
}

export const ABOUT_EXTRAS_KEY = `${PAGE_PREFIX}despre_noi_extras`;

export const PARTNER_STORES_KEY = `${PAGE_PREFIX}magazine_partenere_stores`;

async function getValue(key: string) {
  const [row] = await db
    .select({ value: siteSettings.value })
    .from(siteSettings)
    .where(eq(siteSettings.key, key))
    .limit(1);
  return row?.value;
}

export async function getAboutExtras(): Promise<AboutExtras> {
  return parseAboutExtras(await getValue(ABOUT_EXTRAS_KEY));
}

export async function getPartnerStores(): Promise<PartnerStore[]> {
  return parsePartnerStores(await getValue(PARTNER_STORES_KEY));
}

export async function getSitePagesUpdatedAt(): Promise<Map<string, Date>> {
  const rows = await db
    .select({ key: siteSettings.key, updatedAt: siteSettings.updatedAt })
    .from(siteSettings)
    .where(like(siteSettings.key, PAGE_KEYS_PATTERN));
  return new Map(rows.map((row) => [row.key, row.updatedAt]));
}

// Read by the root layout on every request, so cache it like the nav tree.
const getAllPageNotices = unstable_cache(
  async (): Promise<PageNotice[]> => {
    const rows = await db
      .select({ key: siteSettings.key, value: siteSettings.value })
      .from(siteSettings)
      .where(like(siteSettings.key, `${NOTICE_PREFIX}%`));
    const dates = new Map(rows.map((row) => [row.key, row.value]));
    return SITE_PAGES.flatMap(({ slug, title }) => {
      const date = dates.get(noticeKey(slug));
      return date ? [{ slug, title, date }] : [];
    });
  },
  ["page-notices"],
  { tags: [PAGE_NOTICES_CACHE_TAG], revalidate: 3600 },
);

export async function getPageNotices(): Promise<PageNotice[]> {
  return dropExpiredNotices(await getAllPageNotices(), new Date());
}
