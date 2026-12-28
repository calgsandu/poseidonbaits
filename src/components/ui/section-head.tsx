import Link from "next/link";

/** Title of a home page section, with the green way to the rest of it. */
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
    <div className="mb-6 flex items-center justify-between gap-4 sm:mb-8">
      <h2 className="section-title">{title}</h2>
      {href && (
        <Link href={href} className="btn btn-neon min-h-10 shrink-0 text-sm">
          {action}
        </Link>
      )}
    </div>
  );
}
