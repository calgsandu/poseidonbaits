"use client";

import { useEffect, useRef, useState } from "react";
import { Download, FileSpreadsheet } from "lucide-react";
import { useAnimatedDisclosure } from "@/hooks/use-animated-disclosure";

const STATUSES: { value: string; label: string }[] = [
  { value: "pending", label: "În așteptare" },
  { value: "confirmed", label: "Confirmată" },
  { value: "processing", label: "Procesare" },
  { value: "shipped", label: "Expediată" },
  { value: "delivered", label: "Livrată" },
  { value: "cancelled", label: "Anulată" },
  { value: "refunded", label: "Rambursată" },
];

function todayISO(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Chisinau" }).format(
    new Date(),
  );
}

function daysAgoISO(n: number): string {
  const [y, m, d] = todayISO().split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() - n);
  return dt.toISOString().slice(0, 10);
}

type Preset = { label: string; from: () => string; to: () => string };

const PRESETS: Preset[] = [
  { label: "Azi", from: () => todayISO(), to: () => todayISO() },
  { label: "Ultimele 7 zile", from: () => daysAgoISO(6), to: () => todayISO() },
  { label: "Ultimele 30 zile", from: () => daysAgoISO(29), to: () => todayISO() },
  { label: "Ultimele 90 zile", from: () => daysAgoISO(89), to: () => todayISO() },
];

export function OrdersExportButton() {
  const [open, setOpen] = useState(false);
  const [from, setFrom] = useState(() => daysAgoISO(29));
  const [to, setTo] = useState(() => todayISO());
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
  const popover = useAnimatedDisclosure(open, 180);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onClick(e: MouseEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    }
    function onEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onEsc);
    };
  }, [open]);

  function toggleStatus(v: string) {
    setSelectedStatuses((prev) =>
      prev.includes(v) ? prev.filter((s) => s !== v) : [...prev, v],
    );
  }

  function applyPreset(p: Preset) {
    setFrom(p.from());
    setTo(p.to());
  }

  function buildHref(): string {
    const params = new URLSearchParams({ from, to });
    if (selectedStatuses.length > 0)
      params.set("status", selectedStatuses.join(","));
    return `/admin/comenzi/export?${params.toString()}`;
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="motion-press inline-flex h-10 items-center gap-2 rounded-full border border-black/10 bg-white px-4 text-sm font-semibold text-[var(--color-primary)] hover:bg-[var(--color-surface)]"
      >
        <FileSpreadsheet className="h-4 w-4" />
        Export
      </button>

      {popover.shouldRender && (
        <div
          data-state={popover.state}
          className="motion-popover absolute right-0 top-12 z-20 w-[22rem] max-w-[calc(100vw-2rem)] rounded-2xl border border-black/5 bg-white p-5 shadow-xl"
        >
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--color-primary-light)]">
            Export comenzi (Excel)
          </p>
          <p className="mt-1 text-xs text-[var(--color-text-muted)]">
            Fișier .xlsx cu 3 foi: comenzi, linii produse și rezumat.
          </p>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => applyPreset(p)}
                className="motion-press rounded-full bg-[var(--color-surface)] px-3 py-1 text-xs font-semibold text-[var(--color-primary)] hover:bg-[var(--color-primary)]/10"
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <label className="block">
              <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--color-text-muted)]">
                De la
              </span>
              <input
                type="date"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="mt-1 w-full rounded-lg border border-black/10 bg-white px-2.5 py-2 text-sm"
              />
            </label>
            <label className="block">
              <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--color-text-muted)]">
                Până la
              </span>
              <input
                type="date"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="mt-1 w-full rounded-lg border border-black/10 bg-white px-2.5 py-2 text-sm"
              />
            </label>
          </div>

          <div className="mt-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--color-text-muted)]">
              Status (opțional)
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {STATUSES.map((s) => {
                const active = selectedStatuses.includes(s.value);
                return (
                  <button
                    type="button"
                    key={s.value}
                    onClick={() => toggleStatus(s.value)}
                    className={`motion-press rounded-full border px-2.5 py-1 text-xs font-semibold ${
                      active
                        ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white"
                        : "border-black/10 bg-white text-[var(--color-primary)] hover:bg-[var(--color-surface)]"
                    }`}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>
          </div>

          <p className="mt-4 rounded-lg bg-[var(--color-surface)] px-3 py-2 text-[11px] leading-relaxed text-[var(--color-text-muted)]">
            Fișierul include 3 foi: <b>Comenzi</b> (un rând / comandă),{" "}
            <b>Linii produse</b> (un rând / produs) și{" "}
            <b>Rezumat produse</b> (pivot pe produs).
          </p>

          <a
            href={buildHref()}
            onClick={() => setOpen(false)}
            className="motion-press mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-[var(--color-primary)] px-4 text-sm font-bold uppercase tracking-wider text-white hover:bg-[var(--color-primary-hover)]"
          >
            <Download className="h-4 w-4" />
            Descarcă XLSX
          </a>
        </div>
      )}
    </div>
  );
}
