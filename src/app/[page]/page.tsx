import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Phone } from "lucide-react";
import { PhotoFrame, PhotoFrames, Timeline } from "@/components/about/about-extras";
import { CookieSettingsButton } from "@/components/legal/cookie-settings-button";
import { PartnerStores } from "@/components/partners/partner-stores";
import { PageHeader } from "@/components/ui/page-header";
import { RichText } from "@/components/ui/rich-text";
import { Wave } from "@/components/ui/wave";
import { SITE } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { getAboutExtras, getPartnerStores, getSitePage } from "@/lib/db/site-pages";
import { canonical, openGraph, truncateDescription, twitter } from "@/lib/seo";
import { findSitePage, type SitePageSlug } from "@/lib/site-pages";

type PageProps = { params: Promise<{ page: string }> };

const getCachedSitePage = cache(getSitePage);

// The legal texts carry a date; these do not need one.
const UNDATED: SitePageSlug[] = ["despre-noi", "contact", "magazine-partenere"];
const LEGAL_DEFAULTS_DATE = new Date("2026-06-05T12:00:00Z");

// Working buttons cannot live inside the editable text.
const PAGE_ACTIONS: Partial<Record<SitePageSlug, React.ReactNode>> = {
  contact: (
    <a
      href={SITE.phoneHref}
      className="on-water group relative block overflow-hidden rounded-2xl bg-gradient-to-b from-[var(--water-top)] from-30% to-[var(--water-bed)] px-6 pb-6 pt-16 text-white"
    >
      <span aria-hidden className="absolute inset-x-0 top-0 h-8 bg-[var(--water-sky)]" />
      <Wave className="absolute inset-x-0 top-3 h-6 text-[var(--water-top)]" />
      <span className="flex items-center gap-2 text-[16px]">
        <Phone aria-hidden className="h-5 w-5" />
        Sună-ne
      </span>
      <span className="font-display block whitespace-nowrap text-[clamp(3rem,13vw,5.5rem)] leading-none group-hover:text-[var(--color-neon)]">
        {SITE.phone}
      </span>
    </a>
  ),
  "politica-cookies": <CookieSettingsButton />,
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const page = findSitePage((await params).page);
  if (!page) notFound();
  const { content } = await getCachedSitePage(page.slug);
  const { title } = page;
  const description = truncateDescription(content);
  const path = `/${page.slug}`;
  return {
    title,
    description,
    alternates: canonical(path),
    openGraph: openGraph(path, { title, description }),
    twitter: { ...twitter, title, description },
  };
}

export default async function EditableSitePage({ params }: PageProps) {
  const page = findSitePage((await params).page);
  if (!page) notFound();
  const [{ content, updatedAt }, about, stores] = await Promise.all([
    getCachedSitePage(page.slug),
    page.slug === "despre-noi" ? getAboutExtras() : null,
    page.slug === "magazine-partenere" ? getPartnerStores() : null,
  ]);
  const [mainPhoto, ...otherPhotos] = about?.photos ?? [];
  // What stands next to the text; without it the text takes the whole page.
  const side = mainPhoto ? (
    <PhotoFrame
      photo={mainPhoto}
      sizes="(min-width: 1024px) 660px, 100vw"
      className="max-lg:order-first"
    />
  ) : (
    PAGE_ACTIONS[page.slug]
  );
  const date = UNDATED.includes(page.slug)
    ? null
    : (updatedAt ?? LEGAL_DEFAULTS_DATE);

  return (
    <div className="pb-24 lg:pb-32">
      <div className="mx-auto max-w-7xl px-4 lg:px-6">
        <PageHeader crumbs={[{ label: page.title }]} title={page.title}>
          {date && (
            <p className="text-[15px] text-[var(--color-text-muted)]">
              Actualizat pe {formatDate(date)}
            </p>
          )}
        </PageHeader>
        <div className={side ? "grid items-start gap-8 lg:grid-cols-[1fr_1.15fr] lg:gap-14" : ""}>
          <RichText
            value={content}
            className={`text-[18px] leading-[1.75] ${
              about && !side ? "gap-14 lg:columns-2 [&_p]:break-inside-avoid" : "max-w-[68ch]"
            }`}
          />
          {side}
        </div>
        <PhotoFrames photos={otherPhotos} />
        {stores && <PartnerStores stores={stores} />}
      </div>
      {about && <Timeline title={about.timelineTitle} entries={about.timeline} />}
    </div>
  );
}
