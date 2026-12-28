import { formatPrice } from "@/lib/format";

type DailyPoint = { date: string; total: number };

const at = (iso: string) => new Date(`${iso}T12:00:00Z`);
const shortDay = new Intl.DateTimeFormat("ro-RO", { day: "numeric", timeZone: "UTC" });
const fullDay = new Intl.DateTimeFormat("ro-RO", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

/** The first round number (1, 2 or 5 and zeros) that fits above the tallest bar. */
function roundUp(max: number) {
  const unit = 10 ** Math.floor(Math.log10(max));
  return [1, 2, 5, 10].map((n) => n * unit).find((n) => n >= max)!;
}

/** One bar a day. Hover, tap or Tab shows the day; the table has all of them. */
export function SalesChart({ data }: { data: DailyPoint[] }) {
  const max = Math.max(...data.map((d) => d.total));
  if (max <= 0) return null;
  const top = roundUp(max);

  return (
    <div>
      <div className="grid grid-cols-[auto_1fr] gap-x-3">
        <div
          aria-hidden
          className="relative h-48 w-12 text-right text-[13px] text-[var(--color-text-muted)]"
        >
          <span className="absolute right-0 top-0 -translate-y-1/2">{formatPrice(top)}</span>
          <span className="absolute right-0 top-1/2 -translate-y-1/2">
            {formatPrice(top / 2)}
          </span>
          <span className="absolute bottom-0 right-0 translate-y-1/2">0</span>
        </div>
        <ul className="relative flex h-48 border-b border-[#a9bfd0]">
          <li aria-hidden className="absolute inset-x-0 top-0 h-px bg-[var(--color-line)]" />
          <li aria-hidden className="absolute inset-x-0 top-1/2 h-px bg-[var(--color-line)]" />
          {data.map((d, i) => (
            <li
              key={d.date}
              tabIndex={0}
              aria-label={`${fullDay.format(at(d.date))}: ${formatPrice(d.total)} lei`}
              className="group relative flex flex-1 items-end justify-center px-px"
            >
              <span
                className="w-full max-w-6 rounded-t-[4px] bg-[var(--color-primary)] group-hover:bg-[var(--color-primary-light)] group-focus:bg-[var(--color-primary)]"
                style={{ height: `${(d.total / top) * 100}%` }}
              />
              <span
                aria-hidden
                className={`pointer-events-none absolute bottom-full z-10 mb-1 hidden whitespace-nowrap rounded-lg bg-[var(--color-primary)] px-3 py-2 text-[14px] leading-tight text-white group-hover:block group-focus:block ${
                  i < 3 ? "left-0" : i > data.length - 4 ? "right-0" : ""
                }`}
              >
                <b className="block text-[16px]">{formatPrice(d.total)} lei</b>
                {fullDay.format(at(d.date))}
              </span>
            </li>
          ))}
        </ul>
        <span />
        <div aria-hidden className="mt-1.5 flex text-[13px] text-[var(--color-text-muted)]">
          {data.map((d) => (
            <span key={d.date} className="flex-1 text-center">
              {shortDay.format(at(d.date))}
            </span>
          ))}
        </div>
      </div>

      <details className="mt-4 text-[15px]">
        <summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold underline underline-offset-4">
          Vezi cifrele pe zile
        </summary>
        <table className="mt-1 w-full max-w-sm">
          <tbody>
            {data.toReversed().map((d) => (
              <tr key={d.date} className="border-t border-[var(--color-line)]">
                <th scope="row" className="py-1.5 text-left font-normal">
                  {fullDay.format(at(d.date))}
                </th>
                <td className="text-right font-semibold tabular-nums">
                  {formatPrice(d.total)} lei
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
