import sanitizeHtml from "sanitize-html";

// Kept apart from rich-text.ts so the sanitizer never ships to the browser.
export function sanitizeRichText(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: ["p", "br", "strong", "em", "u", "h2", "ul", "ol", "li"],
    allowedAttributes: { ol: ["start"] },
  });
}
