"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { requestPasswordReset } from "@/actions/auth";
import { Notice } from "@/components/ui/notice";
import { TextField } from "@/components/ui/text-field";
import {
  forgotPasswordSchema,
  type ForgotPasswordInput,
} from "@/lib/validations/auth";

export function ForgotPasswordForm() {
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    reset,
  } = useForm<ForgotPasswordInput>({
    defaultValues: { email: "" },
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = handleSubmit((values) => {
    setFormError(null);
    setSuccess(null);

    startTransition(async () => {
      try {
        const result = await requestPasswordReset(values);
        if (!result.ok) {
          setFormError(result.message);
          return;
        }
        setSuccess(result.message);
        reset({ email: "" });
      } catch {
        setFormError(
          "Nu am putut trimite emailul. Verifică conexiunea și încearcă din nou.",
        );
      }
    });
  });

  const disabled = isPending || isSubmitting;

  return (
    <div>
      {success && (
        <Notice kind="success" className="mb-5">
          {success}
        </Notice>
      )}
      {formError && (
        <Notice kind="error" className="mb-5">
          {formError}
        </Notice>
      )}
      <form className="grid gap-5" onSubmit={onSubmit} noValidate>
        <TextField
          label="Email"
          type="email"
          required
          autoComplete="email"
          error={errors.email?.message}
          {...register("email")}
        />
        <button type="submit" disabled={disabled} className="btn btn-primary h-12 w-full text-base sm:h-14 sm:text-[17px]">
          {disabled ? "Se trimite..." : "Trimite linkul"}
        </button>
      </form>
    </div>
  );
}
