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

/**
 * Blog posts from before the editor used **bold**, "- item" and "1. item".
 * Turns those into editor HTML; posts saved by the editor pass through.
 */
export function blogToRichHtml(value: string | null | undefined): string {
  if (!value || EDITOR_HTML.test(value)) return value ?? "";
  const inline = (text: string) =>
    escapeHtml(text).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");

  let html = "";
  let list: "ul" | "ol" | null = null;
  let blank = false;
  for (const raw of value.trim().split(/\r?\n/)) {
    const line = raw.trim();
    const item = line.match(/^(?:([-•])|\d+\.)\s+(.*)$/);
    const nextList = item ? (item[1] ? "ul" : "ol") : null;
    if (list && list !== nextList) html += `</${list}>`;
    const opensList = nextList && list !== nextList;
    list = nextList;
    if (!line) {
      blank = true;
      continue;
    }
    const heading = line.match(/^\*\*([^*]+)\*\*$/);
    // Headings bring their own space above.
    if (blank && !heading) html += "<p></p>";
    blank = false;
    if (opensList) html += `<${nextList}>`;
    if (item) html += `<li><p>${inline(item[2])}</p></li>`;
    else if (heading) html += `<h2>${escapeHtml(heading[1])}</h2>`;
    else html += `<p>${inline(line)}</p>`;
  }
  return list ? `${html}</${list}>` : html;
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
