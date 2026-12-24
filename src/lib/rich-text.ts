// Descriptions hold either editor HTML or the plain text written before the
// editor existed. Editor output always opens with one of these block tags.
const EDITOR_HTML = /^\s*<(p|h2|ul|ol)\b[^>]*>/i;

function escapeHtml(text: string) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** HTML for the editor and the site. Old plain text becomes one paragraph per line. */
export function toRichHtml(value: string | null | undefined): string {
  if (!value) return "";
  if (EDITOR_HTML.test(value)) return value;
  return value
    .split(/\r?\n/)
    .map((line) => `<p>${escapeHtml(line)}</p>`)
    .join("");
}

/** Text without markup, for meta tags, JSON-LD and teaser cards. */
export function toPlainText(value: string | null | undefined): string {
  if (!value) return "";
  if (!EDITOR_HTML.test(value)) return value;
  return value
    .replace(/<\/(p|h2|li)>|<br\s*\/?>/gi, " ")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}
