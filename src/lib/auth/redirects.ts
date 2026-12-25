const DEFAULT_AUTH_REDIRECT = "/cont";

export function getSafeRedirectPath(
  value: string | null | undefined,
  fallback = DEFAULT_AUTH_REDIRECT,
) {
  if (!value) return fallback;
  if (!value.startsWith("/") || value.startsWith("//")) return fallback;

  try {
    const url = new URL(value, "https://poseidonbaits.local");
    const safePath = `${url.pathname}${url.search}${url.hash}`;

    // "/.//evil.com" passes the check above, then normalizes to "//evil.com".
    if (safePath.startsWith("//")) return fallback;
    if (safePath.startsWith("/api/auth")) return fallback;
    if (safePath.startsWith("/callback")) return fallback;

    return safePath;
  } catch {
    return fallback;
  }
}

export function buildAuthHref(pathname: string, redirectTo?: string | null) {
  const next = getSafeRedirectPath(redirectTo);

  if (!next || next === DEFAULT_AUTH_REDIRECT) {
    return pathname;
  }

  const params = new URLSearchParams({ next });
  return `${pathname}?${params.toString()}`;
}
