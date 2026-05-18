"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { requestPasswordReset } from "@/actions/auth";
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
      {success ? (
        <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {success}
        </div>
      ) : null}

      {formError ? (
        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {formError}
        </div>
      ) : null}

      <form className="space-y-4" onSubmit={onSubmit} noValidate>
        <div>
          <label
            htmlFor="forgot-email"
            className="mb-1.5 block text-sm font-medium"
          >
            Email
          </label>
          <input
            id="forgot-email"
            type="email"
            autoComplete="email"
            placeholder="nume@exemplu.md"
            {...register("email")}
            className="h-11 w-full rounded-xl border border-black/10 bg-white px-4 text-sm outline-none transition focus:border-[var(--color-primary-light)] focus:ring-2 focus:ring-sky-100"
          />
          {errors.email ? (
            <p className="mt-1.5 text-sm text-rose-600">
              {errors.email.message}
            </p>
          ) : null}
        </div>

        <button
          type="submit"
          disabled={disabled}
          className="h-11 w-full rounded-xl bg-[var(--color-primary)] text-sm font-semibold uppercase tracking-wide text-white transition hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {disabled ? "Se trimite..." : "Trimite link de resetare"}
        </button>
      </form>
    </div>
  );
}
