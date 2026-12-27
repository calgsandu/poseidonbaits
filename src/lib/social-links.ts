/** Pages shown in the footer once the admin fills them in under Setări. */
export const SOCIAL_NETWORKS = [
  { key: "social_facebook", label: "Facebook", example: "facebook.com/numele-paginii" },
  { key: "social_instagram", label: "Instagram", example: "instagram.com/numele-contului" },
  { key: "social_whatsapp", label: "WhatsApp", example: "wa.me/37379041210" },
] as const;

export type SocialKey = (typeof SOCIAL_NETWORKS)[number]["key"];
export type SocialLinks = Partial<Record<SocialKey, string>>;

/** A web address with https, "" when left empty, null when it is not one. */
export function parseSocialLink(value: string): string | null {
  const text = value.trim();
  if (!text) return "";
  try {
    const url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
    if (!url.hostname.includes(".") || url.username || url.password) return null;
    url.protocol = "https:";
    return url.href;
  } catch {
    return null;
  }
}
