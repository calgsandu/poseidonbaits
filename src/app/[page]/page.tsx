import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Phone } from "lucide-react";
import { PhotoFrame, PhotoFrames, Timeline } from "@/components/about/about-extras";
import { CookieSettingsButton } from "@/components/legal/cookie-settings-button";
import { PartnerStores } from "@/components/partners/partner-stores";
import { RichText } from "@/components/ui/rich-text";
import { SITE } from "@/lib/constants";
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
      className="inline-flex items-center gap-2 rounded-full bg-[var(--color-primary)] px-5 py-2 text-sm font-bold text-white transition hover:bg-[var(--color-primary-hover)]"
    >
      <Phone className="h-4 w-4" />
      Sună la {SITE.phone}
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
  const action = PAGE_ACTIONS[page.slug];
  const date = UNDATED.includes(page.slug)
    ? null
    : (updatedAt ?? LEGAL_DEFAULTS_DATE);

  return (
    <div className="bg-[var(--color-surface)] text-[var(--color-primary)]">
      <div className="mx-auto max-w-4xl px-4 py-12 lg:px-6 lg:py-16">
        <h1 className="font-display text-4xl uppercase tracking-wide sm:text-5xl">
          {page.title}
        </h1>
        {date && (
          <p className="mt-3 text-sm text-[var(--color-text-muted)]">
            Ultima actualizare:{" "}
            {date.toLocaleDateString("ro-RO", {
              day: "numeric",
              month: "long",
              year: "numeric",
              timeZone: "Europe/Chisinau",
            })}
          </p>
        )}
        <div className="mt-8 flow-root rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5 sm:p-8">
          {mainPhoto && (
            <PhotoFrame
              photo={mainPhoto}
              sizes="(min-width: 768px) 380px, 100vw"
              className="mb-6 md:float-right md:mb-4 md:ml-8 md:w-[46%]"
            />
          )}
          <RichText
            value={content}
            className="text-base leading-7 text-[var(--color-primary)]/90"
          />
          {action && <div className="mt-6">{action}</div>}
        </div>
        <PhotoFrames photos={otherPhotos} />
        {stores && <PartnerStores stores={stores} />}
        {about && (
          <Timeline title={about.timelineTitle} entries={about.timeline} />
        )}
      </div>
    </div>
  );
}
