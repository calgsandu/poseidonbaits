"use client";

import Link from "next/link";
import { X } from "lucide-react";
import { useSyncExternalStore } from "react";
import { readCookieConsent } from "@/components/legal/cookie-settings-button";
import {
  getUnseenNotices,
  type PageNotice,
  type SeenNotices,
} from "@/lib/site-pages";

const SEEN_STORAGE_KEY = "poseidon_page_updates_seen";
const SEEN_EVENT = "poseidon-page-updates-seen";
const EVENTS = ["storage", SEEN_EVENT, "poseidon-cookie-consent-changed"];

function subscribe(onChange: () => void) {
  EVENTS.forEach((name) => window.addEventListener(name, onChange));
  return () =>
    EVENTS.forEach((name) => window.removeEventListener(name, onChange));
}

// Null keeps the popup closed: on the server, and until the visitor has
// answered the cookie banner, which sits in the same place.
function readSeen(): string | null {
  if (!readCookieConsent()) return null;
  return window.localStorage.getItem(SEEN_STORAGE_KEY) ?? "{}";
}

function parseSeen(raw: string): SeenNotices {
  try {
    return (JSON.parse(raw) as SeenNotices | null) ?? {};
  } catch {
    return {};
  }
}

export function PageUpdatesPopup({ notices }: { notices: PageNotice[] }) {
  const raw = useSyncExternalStore(subscribe, readSeen, () => null);
  if (raw === null) return null;

  const seen = parseSeen(raw);
  const unseen = getUnseenNotices(notices, seen);
  if (unseen.length === 0) return null;

  function dismiss(items: PageNotice[]) {
    const next = { ...seen };
    for (const { slug, date } of items) next[slug] = date;
    window.localStorage.setItem(SEEN_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(SEEN_EVENT));
  }

  return (
    <section
      aria-labelledby="page-updates-title"
      className="fixed inset-x-3 bottom-3 z-[70] rounded-2xl border border-white/10 bg-[var(--color-primary-dark)] p-4 text-white shadow-2xl shadow-black/40 sm:left-auto sm:right-4 sm:bottom-4 sm:w-80 sm:p-5"
    >
      <div className="flex items-start justify-between gap-4">
        <h2
          id="page-updates-title"
          className="font-display text-xl uppercase tracking-wide"
        >
          Am modificat
        </h2>
        <button
          type="button"
          aria-label="Închide"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
          onClick={() => dismiss(unseen)}
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <ul className="mt-1 text-sm">
        {unseen.map((notice) => (
          <li key={notice.slug}>
            <Link
              href={`/${notice.slug}`}
              className="inline-block py-1.5 font-semibold text-[var(--color-secondary)] underline-offset-4 hover:underline"
              onClick={() => dismiss([notice])}
            >
              {notice.title}
            </Link>
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="mt-3 w-full rounded-full bg-[var(--color-neon)] px-5 py-2 text-sm font-bold text-[var(--color-primary)] hover:brightness-95"
        onClick={() => dismiss(unseen)}
      >
        Am înțeles
      </button>
    </section>
  );
}
