"use client";

import { X } from "lucide-react";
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

  return (
    <div className="fixed inset-x-0 bottom-0 z-[80] px-3 pb-3 sm:px-4 sm:pb-4">
      <div className="mx-auto max-w-5xl rounded-2xl border border-white/10 bg-[var(--color-primary-dark)] p-4 text-white shadow-2xl shadow-black/40 sm:p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-xl uppercase tracking-wide">
              Preferinte cookie
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-white/75">
              Folosim cookies si stocare locala strict necesare pentru sesiune,
              cos, securitate si functionarea magazinului. Cookies optionale
              pentru analytics sau marketing nu sunt pornite fara acordul tau.
            </p>
          </div>
          <button
            type="button"
            aria-label="Inchide"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
            onClick={rejectOptional}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {customizing && (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="flex items-start gap-3 rounded-xl bg-white/10 p-3">
              <input type="checkbox" checked disabled className="mt-1" />
              <span>
                <span className="block text-sm font-bold">Strict necesare</span>
                <span className="block text-xs leading-5 text-white/65">
                  Sesiune, securitate, cos si preferinta de consimtamant.
                </span>
              </span>
            </label>
            <label className="flex items-start gap-3 rounded-xl bg-white/10 p-3">
              <input
                type="checkbox"
                checked={options.analytics}
                onChange={(event) =>
                  setOptions((prev) => ({
                    ...prev,
                    analytics: event.target.checked,
                  }))
                }
                className="mt-1"
              />
              <span>
                <span className="block text-sm font-bold">Analitice</span>
                <span className="block text-xs leading-5 text-white/65">
                  Masurarea traficului si imbunatatirea magazinului.
                </span>
              </span>
            </label>
            <label className="flex items-start gap-3 rounded-xl bg-white/10 p-3">
              <input
                type="checkbox"
                checked={options.marketing}
                onChange={(event) =>
                  setOptions((prev) => ({
                    ...prev,
                    marketing: event.target.checked,
                  }))
                }
                className="mt-1"
              />
              <span>
                <span className="block text-sm font-bold">Marketing</span>
                <span className="block text-xs leading-5 text-white/65">
                  Campanii, remarketing sau integrari publicitare viitoare.
                </span>
              </span>
            </label>
          </div>
        )}

        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">
          <button
            type="button"
            className="rounded-full border border-white/20 px-5 py-2 text-sm font-bold uppercase tracking-wider text-white hover:bg-white/10"
            onClick={rejectOptional}
          >
            Respinge optionale
          </button>
          <button
            type="button"
            className="rounded-full border border-white/20 px-5 py-2 text-sm font-bold uppercase tracking-wider text-white hover:bg-white/10"
            onClick={() => setCustomizing((value) => !value)}
          >
            Setari
          </button>
          <button
            type="button"
            className="rounded-full bg-[var(--color-neon)] px-5 py-2 text-sm font-bold uppercase tracking-wider text-[var(--color-primary)] hover:brightness-95"
            onClick={customizing ? saveCustom : acceptAll}
          >
            {customizing ? "Salveaza" : "Accepta toate"}
          </button>
        </div>
      </div>
    </div>
  );
}
