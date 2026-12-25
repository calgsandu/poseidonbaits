type Param = string | string[] | undefined;

const MAX_INT4 = 2147483647;
const MAX_IDS = 50;

export function firstParam(v: Param): string | undefined {
  return (Array.isArray(v) ? v[0] : v) || undefined;
}

export function parsePrice(v: Param): number | undefined {
  const raw = firstParam(v);
  const n = raw === undefined ? NaN : Number(raw);
  return n >= 0 && n <= MAX_INT4 ? n : undefined;
}

/** Whole and capped: "1.3" or a huge page would fail in the database. */
export function parsePage(v: Param): number {
  const n = Math.floor(Number(firstParam(v)));
  return n >= 1 ? Math.min(n, 1000) : 1;
}

export function parseIdList(v: Param): number[] {
  return (firstParam(v) ?? "")
    .split(",")
    .map(Number)
    .filter((n) => Number.isInteger(n) && n > 0 && n <= MAX_INT4)
    .slice(0, MAX_IDS);
}

export function parseSearch(v: Param): string | undefined {
  return firstParam(v)?.trim().slice(0, 100) || undefined;
}
