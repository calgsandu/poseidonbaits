"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { updateAccountProfile } from "@/actions/account";
import { Notice, type NoticeState } from "@/components/ui/notice";
import { TextField } from "@/components/ui/text-field";
import { authClient } from "@/lib/auth/client";
import {
  accountProfileFormSchema,
  type AccountProfileFormInput,
} from "@/lib/validations/account";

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
  const [message, setMessage] = useState<NoticeState>(null);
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
          // A refused change comes back as a value, it does not throw.
          const updated = await authClient.updateUser({ name: trimmedName });
          if (updated.error) throw updated.error;
          setSavedName(trimmedName);
        } catch {
          setMessage({
            kind: "warning",
            text: "Telefonul e salvat, dar numele nu s-a putut schimba. Încearcă din nou.",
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
      setMessage({ kind: "success", text: "Datele sunt salvate." });
      router.refresh();
    });
  });

  const disabled = isPending || isSubmitting;

  return (
    <form className="grid gap-5" onSubmit={onSubmit} noValidate>
      <TextField
        label="Nume"
        required
        autoComplete="name"
        error={errors.name?.message}
        {...register("name")}
      />
      <TextField
        label="Telefon"
        type="tel"
        autoComplete="tel"
        error={errors.phone?.message}
        {...register("phone")}
      />
      <TextField
        label="Email"
        type="email"
        readOnly
        hint="Cu el intri în cont, deci rămâne același."
        {...register("email")}
      />
      {message && <Notice kind={message.kind}>{message.text}</Notice>}
      <button type="submit" disabled={disabled} className="btn btn-primary justify-self-start">
        {disabled ? "Se salvează..." : "Salvează datele"}
      </button>
    </form>
  );
}
