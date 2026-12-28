"use client";

import { SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  COOKIE_CONSENT_EVENT,
  readCookieConsent,
  saveCookieConsent,
} from "@/components/legal/cookie-settings-button";

type CookieOptions = {
  analytics: boolean;
  marketing: boolean;
};

const defaultOptions: CookieOptions = {
  analytics: false,
  marketing: false,
};

export function CookieConsentBanner() {
  const [open, setOpen] = useState(false);
  const [customizing, setCustomizing] = useState(false);
  const [options, setOptions] = useState<CookieOptions>(defaultOptions);

  useEffect(() => {
    queueMicrotask(() => {
      const existing = readCookieConsent();
      if (existing) {
        setOptions({
          analytics: existing.analytics,
          marketing: existing.marketing,
        });
        return;
      }
      setOpen(true);
    });
  }, []);

  useEffect(() => {
    const openSettings = () => {
      const existing = readCookieConsent();
      setOptions(
        existing
          ? { analytics: existing.analytics, marketing: existing.marketing }
          : defaultOptions,
      );
      setCustomizing(true);
      setOpen(true);
    };

    window.addEventListener(COOKIE_CONSENT_EVENT, openSettings);
    return () => window.removeEventListener(COOKIE_CONSENT_EVENT, openSettings);
  }, []);

  if (!open) return null;

  const acceptAll = () => {
    saveCookieConsent({ necessary: true, analytics: true, marketing: true });
    setOpen(false);
  };

  const rejectOptional = () => {
    saveCookieConsent({ necessary: true, analytics: false, marketing: false });
    setOpen(false);
  };

  const saveCustom = () => {
    saveCookieConsent({ necessary: true, ...options });
    setOpen(false);
  };

  const choices = [
    {
      key: "analytics",
      label: "Analitice",
      text: "Ne arată ce pagini sunt folosite.",
    },
    {
      key: "marketing",
      label: "Marketing",
      text: "Pentru campanii și reclame.",
    },
  ] as const;

  return (
    <section
      aria-label="Preferințe cookie"
      className="fixed inset-x-2 bottom-2 z-[80] rounded-2xl bg-[var(--color-primary-dark)] p-4 pb-[max(1rem,env(safe-area-inset-bottom))] text-white shadow-2xl shadow-black/40 sm:inset-x-auto sm:bottom-4 sm:left-4 sm:w-[25rem]"
    >
      <p className="text-[15px] leading-snug">
        Cookie-urile necesare țin coșul și contul. Restul, doar dacă ești de
        acord.{" "}
        <Link href="/politica-cookies" className="underline underline-offset-4">
          Detalii
        </Link>
      </p>

      {customizing && (
        <div className="mt-3 grid gap-1">
          {choices.map(({ key, label, text }) => (
            <label key={key} className="flex min-h-11 cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                checked={options[key]}
                onChange={(event) =>
                  setOptions((prev) => ({ ...prev, [key]: event.target.checked }))
                }
                className="h-5 w-5 shrink-0 accent-[var(--color-neon)]"
              />
              <span className="text-sm leading-snug">
                <b>{label}.</b> <span className="text-white/75">{text}</span>
              </span>
            </label>
          ))}
        </div>
      )}

      {/* Refusing is as easy and as visible as accepting. */}
      <div className="mt-3 flex gap-2">
        {customizing ? (
          <button type="button" className="btn flex-1 bg-white text-[var(--color-primary)]" onClick={saveCustom}>
            Salvează
          </button>
        ) : (
          <>
            <button type="button" className="btn flex-1 bg-white px-3 text-[var(--color-primary)]" onClick={rejectOptional}>
              Doar necesare
            </button>
            <button type="button" className="btn flex-1 bg-white px-3 text-[var(--color-primary)]" onClick={acceptAll}>
              Accept toate
            </button>
            <button
              type="button"
              aria-label="Alege cookie-urile"
              className="btn btn-line w-12 shrink-0 px-0"
              onClick={() => setCustomizing(true)}
            >
              <SlidersHorizontal className="h-5 w-5" />
            </button>
          </>
        )}
      </div>
    </section>
  );
}
