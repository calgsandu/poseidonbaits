"use client";

import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { resetPasswordWithToken } from "@/actions/auth";
import { Notice } from "@/components/ui/notice";
import { PasswordField } from "./password-field";
import {
  resetPasswordSchema,
  type ResetPasswordInput,
} from "@/lib/validations/auth";

type ResetPasswordFormProps = {
  token: string;
};

export function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
  } = useForm<ResetPasswordInput>({
    defaultValues: { token, password: "", confirmPassword: "" },
    resolver: zodResolver(resetPasswordSchema),
  });

  const onSubmit = handleSubmit((values) => {
    setFormError(null);
    setSuccess(null);

    startTransition(async () => {
      try {
        const result = await resetPasswordWithToken({ ...values, token });
        if (!result.ok) {
          setFormError(result.message);
          return;
        }
        setSuccess(result.message);
      } catch {
        setFormError(
          "Nu am putut salva parola. Verifică conexiunea și încearcă din nou.",
        );
      }
    });
  });

  const disabled = isPending || isSubmitting || !!success;

  if (success) {
    return (
      <div className="grid gap-5">
        <Notice kind="success">{success}</Notice>
        <Link href="/autentificare" className="btn btn-primary h-12 w-full text-base sm:h-14 sm:text-[17px]">
          Intră în cont
        </Link>
      </div>
    );
  }

  return (
    <div>
      {formError && (
        <Notice kind="error" className="mb-5">
          {formError}
        </Notice>
      )}
      <form className="grid gap-5" onSubmit={onSubmit} noValidate>
        <input type="hidden" value={token} {...register("token")} />
        <PasswordField
          label="Parola nouă"
          autoComplete="new-password"
          hint="Cel puțin 8 caractere."
          error={errors.password?.message}
          {...register("password")}
        />
        <PasswordField
          label="Parola încă o dată"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />
        <button type="submit" disabled={disabled} className="btn btn-primary h-12 w-full text-base sm:h-14 sm:text-[17px]">
          {disabled ? "Se salvează..." : "Salvează parola"}
        </button>
      </form>
    </div>
  );
}
