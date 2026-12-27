const lei = new Intl.NumberFormat("ro-MD", { maximumFractionDigits: 2 });

export function formatPrice(value: number): string {
  return lei.format(value);
}

const longDate = new Intl.DateTimeFormat("ro-RO", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Europe/Chisinau",
});

export function formatDate(value: Date): string {
  return longDate.format(value);
}
