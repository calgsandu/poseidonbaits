// Next signals redirect() / notFound() by throwing an error carrying a special
// `digest`. When a Server Component that calls redirect() is rendered beneath a
// Client Component (e.g. the site chrome), that error can bubble into a custom
// error.tsx boundary instead of being handled by the framework. These helpers
// let the boundary detect and honor the intended navigation.

export type RedirectTarget = { url: string; replace: boolean };

// Digest format: `NEXT_REDIRECT;<replace|push>;<url>;<status>;`
export function getRedirectTarget(error: unknown): RedirectTarget | null {
  const digest =
    error && typeof error === "object" && "digest" in error
      ? (error as { digest?: unknown }).digest
      : undefined;

  if (typeof digest !== "string" || !digest.startsWith("NEXT_REDIRECT")) {
    return null;
  }

  const parts = digest.split(";");
  const kind = parts[1];
  const url = parts[2];
  if (!url) return null;

  return { url, replace: kind === "replace" };
}
