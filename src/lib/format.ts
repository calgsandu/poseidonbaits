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

const shortDateTime = new Intl.DateTimeFormat("ro-RO", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Chisinau",
});

/** Moldova time: the server itself runs on UTC. */
export function formatDateTime(value: Date): string {
  return shortDateTime.format(value);
}
