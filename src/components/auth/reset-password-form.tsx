"use client";

import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { resetPasswordWithToken } from "@/actions/auth";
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
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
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
      <div className="space-y-4">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {success}
        </div>
        <Link
          href="/autentificare"
          className="flex h-11 w-full items-center justify-center rounded-xl bg-[var(--color-primary)] text-sm font-semibold uppercase tracking-wide text-white transition hover:bg-[var(--color-primary-hover)]"
        >
          Mergi la autentificare
        </Link>
      </div>
    );
  }

  return (
    <div>
      {formError ? (
        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {formError}
        </div>
      ) : null}

      <form className="space-y-4" onSubmit={onSubmit} noValidate>
        <input type="hidden" value={token} {...register("token")} />

        <div>
          <label
            htmlFor="reset-password"
            className="mb-1.5 block text-sm font-medium"
          >
            Parolă nouă
          </label>
          <div className="relative">
            <input
              id="reset-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Minim 8 caractere"
              {...register("password")}
              className="h-11 w-full rounded-xl border border-black/10 bg-white px-4 pr-12 text-sm outline-none transition focus:border-[var(--color-primary-light)] focus:ring-2 focus:ring-sky-100"
            />
            <button
              type="button"
              aria-label={showPassword ? "Ascunde parola" : "Afișează parola"}
              aria-pressed={showPassword}
              onClick={() => setShowPassword((current) => !current)}
              className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-xl text-[var(--color-text-soft)] transition hover:text-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-inset focus:ring-sky-100"
            >
              {showPassword ? <EyeOff className="size-4.5" /> : <Eye className="size-4.5" />}
            </button>
          </div>
          {errors.password ? (
            <p className="mt-1.5 text-sm text-rose-600">
              {errors.password.message}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="reset-confirm"
            className="mb-1.5 block text-sm font-medium"
          >
            Confirmă parola
          </label>
          <div className="relative">
            <input
              id="reset-confirm"
              type={showConfirmPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Repetă parola"
              {...register("confirmPassword")}
              className="h-11 w-full rounded-xl border border-black/10 bg-white px-4 pr-12 text-sm outline-none transition focus:border-[var(--color-primary-light)] focus:ring-2 focus:ring-sky-100"
            />
            <button
              type="button"
              aria-label={
                showConfirmPassword ? "Ascunde confirmarea parolei" : "Afișează confirmarea parolei"
              }
              aria-pressed={showConfirmPassword}
              onClick={() => setShowConfirmPassword((current) => !current)}
              className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-xl text-[var(--color-text-soft)] transition hover:text-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-inset focus:ring-sky-100"
            >
              {showConfirmPassword ? (
                <EyeOff className="size-4.5" />
              ) : (
                <Eye className="size-4.5" />
              )}
            </button>
          </div>
          {errors.confirmPassword ? (
            <p className="mt-1.5 text-sm text-rose-600">
              {errors.confirmPassword.message}
            </p>
          ) : null}
        </div>

        <button
          type="submit"
          disabled={disabled}
          className="h-11 w-full rounded-xl bg-[var(--color-primary)] text-sm font-semibold uppercase tracking-wide text-white transition hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {disabled ? "Se salvează..." : "Setează parola nouă"}
        </button>
      </form>
    </div>
  );
}
