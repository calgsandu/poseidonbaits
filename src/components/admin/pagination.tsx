import Link from "next/link";

type Props = {
  basePath: string;
  page: number;
  pageSize: number;
  total: number;
  searchParams: Record<string, string | undefined>;
};

export function Pagination({
  basePath,
  page,
  pageSize,
  total,
  searchParams,
}: Props) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  if (totalPages <= 1) {
    return (
      <div className="flex items-center justify-between border-t border-black/5 px-5 py-3 text-xs text-[var(--color-text-muted)]">
        <span>
          {total} {total === 1 ? "rezultat" : "rezultate"}
        </span>
      </div>
    );
  }

  function buildHref(target: number) {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(searchParams)) {
      if (v) params.set(k, v);
    }
    if (target > 1) params.set("page", String(target));
    else params.delete("page");
    const qs = params.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  }

  const prev = Math.max(1, page - 1);
  const next = Math.min(totalPages, page + 1);
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  const disabledClass =
    "pointer-events-none opacity-40 cursor-not-allowed";
  const linkClass =
    "inline-flex h-8 items-center rounded-full border border-black/10 bg-white px-3 text-xs font-semibold text-[var(--color-primary)] transition hover:bg-[var(--color-surface)]";

  return (
    <div className="flex flex-col items-center justify-between gap-2 border-t border-black/5 px-5 py-3 text-xs text-[var(--color-text-muted)] sm:flex-row">
      <span>
        {from}–{to} din {total}
      </span>
      <div className="flex items-center gap-2">
        <Link
          href={buildHref(prev)}
          className={`${linkClass} ${page === 1 ? disabledClass : ""}`}
        >
          ← Anterior
        </Link>
        <span className="text-xs font-semibold text-[var(--color-primary)]">
          Pagina {page} / {totalPages}
        </span>
        <Link
          href={buildHref(next)}
          className={`${linkClass} ${page === totalPages ? disabledClass : ""}`}
        >
          Următor →
        </Link>
      </div>
    </div>
  );
}
