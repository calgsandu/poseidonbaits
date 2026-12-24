import type { Metadata } from "next";
import { cache } from "react";
import { RichText } from "@/components/ui/rich-text";
import { getAboutContent } from "@/lib/about-page";
import { canonical, openGraph, truncateDescription, twitter } from "@/lib/seo";

const getCachedAboutContent = cache(getAboutContent);

export async function generateMetadata(): Promise<Metadata> {
  const description = truncateDescription(await getCachedAboutContent());
  const title = "Despre noi";
  return {
    title,
    description,
    alternates: canonical("/despre-noi"),
    openGraph: openGraph("/despre-noi", { title, description }),
    twitter: { ...twitter, title, description },
  };
}

export default async function AboutPage() {
  return (
    <div className="bg-[var(--color-surface)] text-[var(--color-primary)]">
      <div className="mx-auto max-w-4xl px-4 py-12 lg:px-6 lg:py-16">
        <h1 className="font-display mb-8 text-4xl uppercase tracking-wide sm:text-5xl">
          Despre noi
        </h1>
        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5 sm:p-8">
          <RichText
            value={await getCachedAboutContent()}
            className="text-base leading-7 text-[var(--color-primary)]/90 lg:text-lg lg:leading-8"
          />
        </div>
      </div>
    </div>
  );
}
