import { asc, ne } from "drizzle-orm";
import { ABOUT_SETTING_KEY } from "@/lib/about-page";
import { db } from "@/lib/db";
import { siteSettings } from "@/lib/db/schema";
import { PageHeader } from "@/components/admin/ui";
import { SettingsEditor } from "@/components/admin/settings-editor";

export const dynamic = "force-dynamic";

const SUGGESTIONS: {
  key: string;
  hint: string;
  type: "string" | "number" | "boolean" | "json";
}[] = [
  { key: "shipping_cost_default", hint: "Cost implicit livrare (MDL)", type: "number" },
  { key: "free_shipping_threshold", hint: "Prag livrare gratuită (MDL)", type: "number" },
  { key: "phone", hint: "Număr de telefon afișat în navbar/footer", type: "string" },
  { key: "address", hint: "Adresa fizică (Cantemir, Moldova)", type: "string" },
  { key: "contact_email", hint: "Email de contact pentru clienți", type: "string" },
  { key: "social_facebook", hint: "URL pagina Facebook", type: "string" },
  { key: "social_instagram", hint: "URL pagina Instagram", type: "string" },
  { key: "social_whatsapp", hint: "URL WhatsApp (wa.me)", type: "string" },
  { key: "hero_banners", hint: "JSON array: [{imageUrl, title, subtitle, link}]", type: "json" },
];

export default async function AdminSettingsPage() {
  const rows = await db
    .select()
    .from(siteSettings)
    // Edited on its own page, not as a raw value.
    .where(ne(siteSettings.key, ABOUT_SETTING_KEY))
    .orderBy(asc(siteSettings.key));

  return (
    <div>
      <PageHeader
        title="Setări site"
        description="Configurare contact, livrare, social media, bannere homepage."
      />
      <SettingsEditor initial={rows} suggestions={SUGGESTIONS} />
    </div>
  );
}
