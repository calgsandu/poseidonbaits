type DailyPoint = { date: string; total: number };

function formatDay(iso: string) {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("ro-RO", { day: "2-digit", month: "short" });
}

export function SalesChart({
  data,
  height = 180,
}: {
  data: DailyPoint[];
  height?: number;
}) {
  const width = 720;
  const padding = { top: 16, right: 12, bottom: 24, left: 12 };
  const innerW = width - padding.left - padding.right;
  const innerH = height - padding.top - padding.bottom;

  const max = Math.max(1, ...data.map((d) => d.total));
  const n = Math.max(data.length, 1);
  const stepX = innerW / Math.max(n - 1, 1);

  const pts = data.map((d, i) => {
    const x = padding.left + i * stepX;
    const y = padding.top + innerH - (d.total / max) * innerH;
    return { x, y, d };
  });

  const linePath = pts
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");

  const areaPath =
    pts.length > 0
      ? `${linePath} L ${pts[pts.length - 1].x.toFixed(1)} ${(padding.top + innerH).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(padding.top + innerH).toFixed(1)} Z`
      : "";

  const gridLines = [0.25, 0.5, 0.75].map((r) => padding.top + innerH * (1 - r));

  const totalSum = data.reduce((s, d) => s + d.total, 0);

  const labelEvery = Math.ceil(n / 7);

  return (
    <div className="w-full">
      <div className="mb-2 flex items-end justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--color-primary-light)]">
            Vânzări — ultimele {n} zile
          </p>
          <p className="mt-1 font-display text-3xl text-[var(--color-primary)]">
            {totalSum.toLocaleString("ro-RO")} lei
          </p>
        </div>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-primary-light)" stopOpacity="0.35" />
            <stop offset="100%" stopColor="var(--color-primary-light)" stopOpacity="0" />
          </linearGradient>
        </defs>

        {gridLines.map((y, i) => (
          <line
            key={i}
            x1={padding.left}
            x2={width - padding.right}
            y1={y}
            y2={y}
            stroke="currentColor"
            strokeOpacity="0.08"
            strokeDasharray="3 4"
          />
        ))}

        {areaPath && <path d={areaPath} fill="url(#salesFill)" />}
        {linePath && (
          <path
            d={linePath}
            fill="none"
            stroke="var(--color-primary)"
            strokeWidth="2.2"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        )}

        {pts.map((p, i) => (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={p.d.total > 0 ? 3 : 0}
            fill="white"
            stroke="var(--color-primary)"
            strokeWidth="1.6"
          />
        ))}

        {pts.map((p, i) =>
          i % labelEvery === 0 || i === pts.length - 1 ? (
            <text
              key={`l-${i}`}
              x={p.x}
              y={height - 6}
              textAnchor="middle"
              className="fill-[var(--color-text-muted)]"
              fontSize="10"
            >
              {formatDay(p.d.date)}
            </text>
          ) : null,
        )}
      </svg>
    </div>
  );
}
