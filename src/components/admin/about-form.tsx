"use client";

import { useState, useTransition } from "react";
import { saveAboutPage } from "@/actions/settings";
import { RichTextEditor } from "@/components/admin/rich-text-editor";
import {
  FormSection,
  PrimaryButton,
  StickyActionBar,
} from "@/components/admin/ui";

export function AboutForm({ initialContent }: { initialContent: string }) {
  const [content, setContent] = useState(initialContent);
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(
    null,
  );
  const [pending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setResult(null);
    startTransition(async () => setResult(await saveAboutPage(content)));
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <FormSection title="Conținut">
        <RichTextEditor
          label="Textul paginii Despre noi"
          value={initialContent}
          onChange={setContent}
          minHeight="20rem"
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
          href="/despre-noi"
          target="_blank"
          className="px-3 text-sm font-semibold text-[var(--color-primary)] hover:underline"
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
