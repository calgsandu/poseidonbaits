import Link from "next/link";

/** Title of a home page section, with the way to the rest of it. */
export function SectionHead({
  title,
  href,
  action = "Vezi toate",
}: {
  title: string;
  href?: string;
  action?: string;
}) {
  return (
    <div className="mb-4 flex items-center justify-between gap-4 sm:mb-8">
      <h2 className="section-title">{title}</h2>
      {href && (
        <Link href={href} className="btn btn-line min-h-9 shrink-0 px-4 text-[13px] sm:min-h-10 sm:px-5 sm:text-sm">
          {action}
        </Link>
      )}
    </div>
  );
}
