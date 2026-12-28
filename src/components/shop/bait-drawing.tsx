import type { BaitKind } from "@/lib/bait-behavior";

const LINE = "rgba(255,255,255,.55)";
const METAL = "#dbe7ee";

function Ball({ x, y, r, color }: { x: number; y: number; r: number; color: string }) {
  return (
    <>
      <circle cx={x} cy={y} r={r} fill={color} />
      <circle cx={x - r * 0.35} cy={y - r * 0.38} r={r * 0.26} fill="#fff" opacity=".4" />
    </>
  );
}

/** Lead on the bottom, with the hooklink that runs to the hook. */
function Rig({ to }: { to: string }) {
  return (
    <>
      <path d={`M40 129${to}`} fill="none" stroke={LINE} strokeWidth="1.6" />
      <path d="M12 134c0-8 6-12 15-12s15 4 15 12z" fill="#8ba3b3" />
    </>
  );
}

function Hook({ d }: { d: string }) {
  return (
    <path
      d={d}
      fill="none"
      stroke={METAL}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

const CRUMBS = [
  [58, 0],
  [72, -1.6],
  [84, -3.1],
  [96, -0.8],
  [108, -2.4],
  [66, -4.2],
  [101, -3.8],
];

const LOOSE = [
  [50, 126, 8],
  [68, 127, 7],
  [84, 125, 9],
  [103, 127, 7],
  [121, 126, 8],
  [92, 112, 7],
  [74, 113, 7],
];

/** How each kind of bait sits in the water. The bottom is at y = 134. */
export function BaitDrawing({
  kind,
  color,
  className = "",
}: {
  kind: BaitKind;
  color: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 170 140" aria-hidden className={className}>
      {kind === "popup" && (
        <>
          <Rig to="C64 134 92 134 112 132" />
          <circle cx="112" cy="131" r="3.2" fill="#8ba3b3" />
          <g className="bait-float">
            <path d="M112 131V92" stroke={LINE} strokeWidth="1.6" />
            <Hook d="M112 92V74a7 7 0 0 1 14 0v7l-4-2" />
            <path d="M119 67V60" stroke={LINE} strokeWidth="1.6" />
            <Ball x={119} y={46} r={15} color={color} />
          </g>
        </>
      )}

      {kind === "wafter" && (
        <>
          <Rig to="C60 134 74 133 88 130" />
          <g className="bait-tilt">
            <Hook d="M88 130l18-8a6.5 6.5 0 0 1 6 11l-5-1" />
            <path d="M108 121l8-7" stroke={LINE} strokeWidth="1.6" />
            <rect x="112" y="92" width="36" height="22" rx="11" fill={color} />
            <rect x="118" y="96" width="13" height="5" rx="2.5" fill="#fff" opacity=".4" />
          </g>
        </>
      )}

      {kind === "sinking" && (
        <>
          <Rig to="C58 133 66 132 76 131" />
          <Hook d="M76 131h20a6.5 6.5 0 0 0 0-13l-4 3" />
          <path d="M101 126h12" stroke={LINE} strokeWidth="1.6" />
          <Ball x={127} y={119} r={15} color={color} />
        </>
      )}

      {kind === "cloud" && (
        <>
          <ellipse cx="84" cy="104" rx="54" ry="28" fill={color} opacity=".16" />
          <ellipse cx="82" cy="114" rx="38" ry="18" fill={color} opacity=".22" />
          {CRUMBS.map(([x, delay], i) => (
            <circle
              key={x}
              cx={x}
              cy={118 - (i % 3) * 6}
              r={i % 2 ? 2.2 : 3}
              fill={color}
              className="bait-crumb"
              style={{ animationDelay: `${delay}s` }}
            />
          ))}
          <path d="M46 134c2-14 18-22 38-22s36 8 38 22z" fill={color} />
        </>
      )}

      {kind === "pva" && (
        <>
          <Rig to="C58 133 70 132 82 130" />
          {LOOSE.map(([x, y, r]) => (
            <circle key={x} cx={x + 32} cy={y - 6} r={r - 1} fill={color} opacity={0.75 + (r % 3) / 10} />
          ))}
          <path
            d="M80 128c-6-22 2-40 36-40s44 18 36 40c-3 7-69 7-72 0zM88 98l58 30M82 112l44 20M104 90l48 24M146 100l-58 30M150 114l-42 19M128 89l-46 24M116 88l-6-14h12z"
            fill="none"
            stroke="#fff"
            strokeWidth="1.2"
            opacity=".6"
          />
        </>
      )}

      {kind === "bed" &&
        LOOSE.map(([x, y, r]) => <Ball key={x} x={x} y={y} r={r} color={color} />)}
    </svg>
  );
}
