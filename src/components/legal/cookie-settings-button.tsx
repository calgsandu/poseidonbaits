"use client";

export const COOKIE_CONSENT_STORAGE_KEY = "poseidon_cookie_consent_v1";
export const COOKIE_CONSENT_EVENT = "poseidon-cookie-consent-open";

export type CookieConsentValue = {
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  updatedAt: string;
};

export function saveCookieConsent(value: Omit<CookieConsentValue, "updatedAt">) {
  const nextValue: CookieConsentValue = {
    ...value,
    necessary: true,
    updatedAt: new Date().toISOString(),
  };
  window.localStorage.setItem(
    COOKIE_CONSENT_STORAGE_KEY,
    JSON.stringify(nextValue),
  );
  window.dispatchEvent(
    new CustomEvent("poseidon-cookie-consent-changed", { detail: nextValue }),
  );
}

export function readCookieConsent() {
  try {
    const raw = window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CookieConsentValue>;
    if (parsed.necessary !== true) return null;
    return {
      necessary: true,
      analytics: Boolean(parsed.analytics),
      marketing: Boolean(parsed.marketing),
      updatedAt: String(parsed.updatedAt ?? ""),
    } satisfies CookieConsentValue;
  } catch {
    return null;
  }
}

export function CookieSettingsButton({
  className,
  children = "Administreaza preferintele cookie",
}: {
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <button
      type="button"
      className={
        className ??
        "rounded-full bg-[var(--color-primary)] px-5 py-2 text-sm font-bold uppercase tracking-wider text-white transition hover:bg-[var(--color-primary-hover)]"
      }
      onClick={() => {
        window.dispatchEvent(new Event(COOKIE_CONSENT_EVENT));
      }}
    >
      {children}
    </button>
  );
}
