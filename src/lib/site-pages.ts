// Text pages the admin can edit. Safe to import in client components: the
// default texts live in site-page-defaults.ts.
export const SITE_PAGES = [
  { slug: "despre-noi", title: "Despre noi" },
  { slug: "contact", title: "Contact" },
  { slug: "magazine-partenere", title: "Magazine partenere" },
  { slug: "livrare", title: "Livrare" },
  { slug: "retururi", title: "Retururi și reclamații" },
  { slug: "termeni-si-conditii", title: "Termeni și condiții" },
  { slug: "politica-de-confidentialitate", title: "Politica de confidențialitate" },
  { slug: "politica-cookies", title: "Politica cookies" },
] as const;

export type SitePage = (typeof SITE_PAGES)[number];
export type SitePageSlug = SitePage["slug"];

export function findSitePage(slug: string): SitePage | undefined {
  return SITE_PAGES.find((page) => page.slug === slug);
}

/** A page change the admin chose to announce. `date` is an ISO timestamp. */
export type PageNotice = { slug: SitePageSlug; title: string; date: string };

/** Slug -> date of the last notice this visitor dismissed. */
export type SeenNotices = Record<string, string>;

const NOTICE_DAYS = 30;

/** Old notices stop showing, so a new visitor is not told about last year's edit. */
export function dropExpiredNotices(notices: PageNotice[], now: Date): PageNotice[] {
  const oldest = new Date(now.getTime() - NOTICE_DAYS * 86_400_000).toISOString();
  return notices.filter((notice) => notice.date > oldest);
}

export function getUnseenNotices(notices: PageNotice[], seen: SeenNotices): PageNotice[] {
  return notices.filter((notice) => !(seen[notice.slug] >= notice.date));
}
