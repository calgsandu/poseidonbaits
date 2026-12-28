"use client";

import { useState, useTransition } from "react";
import { saveSettings } from "@/actions/settings";
import { FormSection } from "@/components/admin/ui";
import { Notice, type NoticeState } from "@/components/ui/notice";
import { TextField } from "@/components/ui/text-field";
import { SOCIAL_NETWORKS } from "@/lib/social-links";
import type { SettingsInput } from "@/lib/validations/admin";

export function SettingsForm({ initial }: { initial: SettingsInput }) {
  const [pending, startTransition] = useTransition();
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<NoticeState>(null);

  const field = (key: keyof SettingsInput) => ({
    value: values[key],
    error: errors[key],
    onChange: (e: { target: { value: string } }) =>
      setValues((all) => ({ ...all, [key]: e.target.value })),
  });

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    startTransition(async () => {
      const result = await saveSettings(values);
      setErrors(result.fieldErrors ?? {});
      setMessage({ kind: result.ok ? "success" : "error", text: result.message });
    });
  }

  return (
    <form onSubmit={onSubmit} className="grid max-w-3xl gap-6">
      <FormSection title="Livrare">
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            label="Cât costă livrarea, în lei"
            required
            inputMode="decimal"
            {...field("shipping_cost_default")}
          />
          <TextField
            label="Gratuită de la, în lei"
            hint="Suma produselor din coș."
            required
            inputMode="decimal"
            {...field("free_shipping_threshold")}
          />
        </div>
      </FormSection>
      <FormSection
        title="Rețele sociale"
        description="Apar în subsolul site-ului. Lasă gol ce nu ai."
      >
        {SOCIAL_NETWORKS.map(({ key, label, example }) => (
          <TextField
            key={key}
            label={label}
            hint={`De exemplu ${example}`}
            inputMode="url"
            {...field(key)}
          />
        ))}
      </FormSection>
      {message && <Notice kind={message.kind}>{message.text}</Notice>}
      <button type="submit" disabled={pending} className="btn btn-primary justify-self-start">
        {pending ? "Se salvează..." : "Salvează"}
      </button>
    </form>
  );
}
