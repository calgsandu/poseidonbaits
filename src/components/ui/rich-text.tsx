import { toRichHtml } from "@/lib/rich-text";
import { sanitizeRichText } from "@/lib/rich-text-sanitize";

/** Server-only: renders admin-written text (editor HTML or old plain text). */
export function RichText({
  value,
  className = "",
}: {
  value: string;
  className?: string;
}) {
  return (
    <div
      className={`rich-text ${className}`}
      dangerouslySetInnerHTML={{ __html: sanitizeRichText(toRichHtml(value)) }}
    />
  );
}
