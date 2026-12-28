// Places catch photos without cropping them. A ratio is width / height.

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

/**
 * Home page: the widest photo is large, the others stand next to it, stacked
 * when that keeps the block from getting too tall and side by side otherwise.
 * `width` is how wide the whole block is when it is 1 unit tall.
 */
export function arrangeHome(ratios: number[]) {
  const lead = ratios.indexOf(Math.max(...ratios));
  const rest = ratios.map((_, i) => i).filter((i) => i !== lead);
  const row = sum(rest.map((i) => ratios[i]!));
  const stack = 1 / sum(rest.map((i) => 1 / ratios[i]!));
  const stacked = rest.length > 1 && ratios[lead]! + stack >= 1.7;
  const restWidth = rest.length === 0 ? 0 : stacked ? stack : row;
  return { lead, rest, stacked, restWidth, width: (ratios[lead] ?? 0) + restWidth };
}

/** Gallery page: columns that end as close to the same height as possible. */
export function splitColumns(ratios: number[], count: number): number[][] {
  const CAPTION = 0.2;
  const height = (i: number) => 1 / ratios[i]! + CAPTION;
  const columns = Array.from({ length: count }, () => ({ height: 0, items: [] as number[] }));

  for (const i of ratios.map((_, n) => n).sort((a, b) => height(b) - height(a))) {
    const shortest = columns.reduce((a, b) => (b.height < a.height ? b : a));
    shortest.items.push(i);
    shortest.height += height(i);
  }
  return columns
    .map((column) => column.items.sort((a, b) => a - b))
    .filter((items) => items.length > 0)
    .sort((a, b) => a[0]! - b[0]!);
}
