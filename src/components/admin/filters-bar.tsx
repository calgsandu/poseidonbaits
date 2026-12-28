"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { inputClass } from "@/components/admin/ui";

type SelectOption = { value: string; label: string };

type Props = {
  basePath: string;
  searchPlaceholder?: string;
  selects?: {
    key: string;
    label: string;
    options: SelectOption[];
  }[];
};

export function FiltersBar({ basePath, searchPlaceholder, selects }: Props) {
  const router = useRouter();
  const params = useSearchParams();
  const currentQ = params.get("q") ?? "";

  const [q, setQ] = useState(currentQ);

  const [synced, setSynced] = useState(currentQ);
  if (synced !== currentQ) {
    setSynced(currentQ);
    setQ(currentQ);
  }

  function pushWith(updater: (p: URLSearchParams) => void) {
    const next = new URLSearchParams(params.toString());
    updater(next);
    next.delete("page");
    const qs = next.toString();
    router.push(qs ? `${basePath}?${qs}` : basePath);
  }

  useEffect(() => {
    const handle = setTimeout(() => {
      if (q === currentQ) return;
      pushWith((p) => {
        if (q) p.set("q", q);
        else p.delete("q");
      });
    }, 300);
    return () => clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  return (
    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />
        <input
          className={inputClass}
          style={{ paddingLeft: 38 }}
          aria-label={searchPlaceholder ?? "Caută"}
          placeholder={searchPlaceholder ?? "Caută"}
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      {selects?.map((s) => {
        const value = params.get(s.key) ?? "";
        return (
          <select
            key={s.key}
            aria-label={s.label}
            className={`${inputClass} sm:max-w-[16rem]`}
            value={value}
            onChange={(e) => {
              const v = e.target.value;
              pushWith((p) => {
                if (v) p.set(s.key, v);
                else p.delete(s.key);
              });
            }}
          >
            <option value="">{s.label}</option>
            {s.options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        );
      })}
    </div>
  );
}
