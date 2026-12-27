"use client";

import { useState, useTransition } from "react";
import { saveSitePage } from "@/actions/site-pages";
import { AboutExtrasFields } from "@/components/admin/about-extras-fields";
import { PartnerStoresFields } from "@/components/admin/partner-stores-fields";
import { RichTextEditor } from "@/components/admin/rich-text-editor";
import {
  FormSection,
  PrimaryButton,
  StickyActionBar,
} from "@/components/admin/ui";
import { Checkbox } from "@/components/ui/checkbox";
import type { AboutExtras } from "@/lib/about-page";
import type { PartnerStore } from "@/lib/partner-stores";
import type { SitePage } from "@/lib/site-pages";

export function SitePageForm({
  page,
  initialContent,
  initialAbout,
  initialStores,
}: {
  page: SitePage;
  initialContent: string;
  /** Photos and timeline, only for "Despre noi". */
  initialAbout?: AboutExtras;
  /** Store blocks, only for "Magazine partenere". */
  initialStores?: PartnerStore[];
}) {
  const [content, setContent] = useState(initialContent);
  const [about, setAbout] = useState(initialAbout);
  const [stores, setStores] = useState(initialStores);
  const [announce, setAnnounce] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(
    null,
  );
  const [pending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setResult(null);
    startTransition(async () => {
      const next = await saveSitePage({
        slug: page.slug,
        content,
        announce,
        about,
        stores,
      });
      setResult(next);
      // The next small fix should not notify everyone again by accident.
      if (next.ok) setAnnounce(false);
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <FormSection title="Conținut">
        <RichTextEditor
          label={`Textul paginii ${page.title}`}
          value={initialContent}
          onChange={setContent}
          minHeight="20rem"
        />
      </FormSection>

      {about && (
        <AboutExtrasFields
          value={about}
          onChange={(update) => setAbout((previous) => previous && update(previous))}
        />
      )}

      {stores && (
        <PartnerStoresFields
          value={stores}
          onChange={(update) => setStores((previous) => previous && update(previous))}
        />
      )}

      <FormSection title="Publicare">
        <Checkbox
          id="announce"
          label="Anunță clienții"
          description={`Fiecare vizitator vede o dată popup-ul „Am modificat: ${page.title}”. Lasă nebifat pentru corecturi mici.`}
          checked={announce}
          onChange={(e) => setAnnounce(e.target.checked)}
        />
        {result && (
          <p
            role="status"
            className={`rounded-lg px-3 py-2 text-xs ${
              result.ok
                ? "bg-emerald-50 text-emerald-700"
                : "bg-rose-50 text-rose-700"
            }`}
          >
            {result.message}
          </p>
        )}
      </FormSection>

      <StickyActionBar>
        <a
          href={`/${page.slug}`}
          target="_blank"
          className="px-3 text-[15px] font-semibold text-[var(--color-primary)] hover:underline"
        >
          Vezi pagina
        </a>
        <PrimaryButton type="submit" disabled={pending}>
          {pending ? "Se salvează..." : "Salvează"}
        </PrimaryButton>
      </StickyActionBar>
    </form>
  );
}
