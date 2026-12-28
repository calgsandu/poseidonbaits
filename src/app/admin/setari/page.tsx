import { SettingsForm } from "@/components/admin/settings-form";
import { PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth/helpers";
import { getShippingRates, getSocialLinks } from "@/lib/db/queries";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  await requireAdmin();
  const [shipping, social] = await Promise.all([getShippingRates(), getSocialLinks()]);

  return (
    <div>
      <PageHeader title="Setări" />
      <SettingsForm
        initial={{
          shipping_cost_default: String(shipping.defaultCost),
          free_shipping_threshold: String(shipping.freeThreshold),
          social_facebook: social.social_facebook ?? "",
          social_instagram: social.social_instagram ?? "",
          social_whatsapp: social.social_whatsapp ?? "",
        }}
      />
    </div>
  );
}
