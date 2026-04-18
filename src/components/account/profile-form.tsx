"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { updateAccountProfile } from "@/actions/account";
import { authClient } from "@/lib/auth/client";
import {
  accountProfileFormSchema,
  type AccountProfileFormInput,
} from "@/lib/validations/account";

type MessageState =
  | { kind: "success" | "error" | "warning"; text: string }
  | null;

export function ProfileForm({
  initialEmail,
  initialName,
  initialPhone,
}: {
  initialEmail: string;
  initialName: string;
  initialPhone: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [savedName, setSavedName] = useState(initialName.trim());
  const [message, setMessage] = useState<MessageState>(null);
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    reset,
    setError,
  } = useForm<AccountProfileFormInput>({
    defaultValues: {
      email: initialEmail,
      name: initialName,
      phone: initialPhone,
    },
    resolver: zodResolver(accountProfileFormSchema),
  });

  const onSubmit = handleSubmit((values) => {
    setMessage(null);

    startTransition(async () => {
      const trimmedName = values.name.trim();
      const result = await updateAccountProfile({
        phone: values.phone,
      });

      if (!result.ok) {
        setMessage({ kind: "error", text: result.message });
        for (const [field, messages] of Object.entries(result.fieldErrors ?? {})) {
          if (!messages?.[0]) continue;
          setError(field as keyof AccountProfileFormInput, {
            message: messages[0],
            type: "server",
          });
        }
        return;
      }

      if (trimmedName !== savedName) {
        try {
          await authClient.updateUser({ name: trimmedName });
          setSavedName(trimmedName);
        } catch {
          setMessage({
            kind: "warning",
            text: "Telefonul a fost salvat, dar numele nu a putut fi actualizat acum.",
          });
          router.refresh();
          return;
        }
      }

      reset({
        email: initialEmail,
        name: trimmedName,
        phone: values.phone,
      });
      setMessage({ kind: "success", text: "Datele contului au fost actualizate." });
      router.refresh();
    });
  });

  const disabled = isPending || isSubmitting;

  return (
    <form className="space-y-5" onSubmit={onSubmit} noValidate>
      {message ? (
        <div
          className={`rounded-2xl border px-4 py-3 text-sm ${
            message.kind === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : message.kind === "warning"
                ? "border-amber-200 bg-amber-50 text-amber-700"
                : "border-rose-200 bg-rose-50 text-rose-700"
          }`}
        >
          {message.text}
        </div>
      ) : null}

      <div>
        <label htmlFor="account-name" className="mb-1.5 block text-sm font-medium">
          Nume
        </label>
        <input
          id="account-name"
          type="text"
          autoComplete="name"
          {...register("name")}
          className="h-12 w-full rounded-2xl border border-black/10 bg-white px-4 text-sm outline-none transition focus:border-[var(--color-primary-light)] focus:ring-2 focus:ring-sky-100"
        />
        {errors.name ? <p className="mt-1.5 text-sm text-rose-600">{errors.name.message}</p> : null}
      </div>

      <div>
        <label htmlFor="account-email" className="mb-1.5 block text-sm font-medium">
          Email
        </label>
        <input
          id="account-email"
          type="email"
          readOnly
          {...register("email")}
          className="h-12 w-full rounded-2xl border border-black/10 bg-[var(--color-surface)] px-4 text-sm text-[var(--color-text-muted)] outline-none"
        />
        <p className="mt-1.5 text-xs text-[var(--color-text-muted)]">
          Emailul de autentificare rămâne neschimbat în această etapă.
        </p>
      </div>

      <div>
        <label htmlFor="account-phone" className="mb-1.5 block text-sm font-medium">
          Telefon
        </label>
        <input
          id="account-phone"
          type="tel"
          autoComplete="tel"
          placeholder="0790 41 210"
          {...register("phone")}
          className="h-12 w-full rounded-2xl border border-black/10 bg-white px-4 text-sm outline-none transition focus:border-[var(--color-primary-light)] focus:ring-2 focus:ring-sky-100"
        />
        {errors.phone ? (
          <p className="mt-1.5 text-sm text-rose-600">{errors.phone.message}</p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={disabled}
        className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[var(--color-primary)] px-6 text-sm font-bold uppercase tracking-wider text-white transition hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {disabled ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
        {disabled ? "Se salvează..." : "Salvează datele"}
      </button>
    </form>
  );
}
