const lei = new Intl.NumberFormat("ro-MD", { maximumFractionDigits: 2 });

export function formatPrice(value: number): string {
  return lei.format(value);
}
