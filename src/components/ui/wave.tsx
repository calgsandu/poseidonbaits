// The curve repeats every 600 units, so sliding it by half its width loops
// without a visible seam.
const CURVE =
  "M0 30Q150 6 300 30T600 30T900 30T1200 30T1500 30T1800 30T2100 30T2400 30V60H0Z";

/** Water surface. Takes the text colour; everything above the line is see-through. */
export function Wave({
  className = "",
  slow = false,
}: {
  className?: string;
  slow?: boolean;
}) {
  return (
    <div aria-hidden className={`pointer-events-none overflow-hidden ${className}`}>
      <svg
        viewBox="0 0 2400 60"
        preserveAspectRatio="none"
        className={`block h-full w-[200%] ${slow ? "water-drift-slow" : "water-drift"}`}
      >
        <path d={CURVE} fill="currentColor" />
      </svg>
    </div>
  );
}
