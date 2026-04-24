"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { authClient } from "@/lib/auth/client";
import { getSafeRedirectPath } from "@/lib/auth/redirects";
import { signUpSchema, type SignUpInput } from "@/lib/validations/auth";
import { GoogleSignInButton } from "./google-sign-in-button";

function getSignUpErrorMessage(message?: string) {
  if (!message) return "Contul nu a putut fi creat. Încearcă din nou.";
  const normalized = message.toLowerCase();
  if (
    normalized.includes("already") ||
    normalized.includes("exists") ||
    normalized.includes("taken")
  ) {
    return "Există deja un cont asociat acestei adrese de email.";
  }
  if (normalized.includes("password")) {
    return "Parola nu respectă cerințele minime de securitate.";
  }
  return "Contul nu a putut fi creat. Încearcă din nou.";
}

export function RegisterForm({
  callbackURL,
  redirectTo,
}: {
  callbackURL: string;
  redirectTo: string;
}) {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
  } = useForm<SignUpInput>({
    defaultValues: {
      confirmPassword: "",
      email: "",
      name: "",
      password: "",
      redirectTo,
    },
    resolver: zodResolver(signUpSchema),
  });

  const onSubmit = handleSubmit((values) => {
    setFormError(null);

    startTransition(async () => {
      const { data, error } = await authClient.signUp.email({
        name: values.name,
        email: values.email,
        password: values.password,
      });

      if (error) {
        setFormError(getSignUpErrorMessage(error.message));
        return;
      }

      const safeRedirect = getSafeRedirectPath(values.redirectTo);
      const target = data?.token ? safeRedirect : "/autentificare?created=1";
      router.replace(target);
      router.refresh();
    });
  });

  const disabled = isPending || isSubmitting;

  return (
    <div>
      {formError ? (
        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {formError}
        </div>
      ) : null}

      <GoogleSignInButton callbackURL={callbackURL} />

      <div className="my-5 flex items-center gap-3 text-xs uppercase tracking-[0.2em] text-[var(--color-text-soft)]">
        <span className="h-px flex-1 bg-black/10" />
        sau
        <span className="h-px flex-1 bg-black/10" />
      </div>

      <form className="space-y-4" onSubmit={onSubmit} noValidate>
        <input type="hidden" value={redirectTo} {...register("redirectTo")} />

        <div>
          <label htmlFor="register-name" className="mb-1.5 block text-sm font-medium">
            Nume
          </label>
          <input
            id="register-name"
            type="text"
            autoComplete="name"
            placeholder="Numele tău"
            {...register("name")}
            className="h-11 w-full rounded-xl border border-black/10 bg-white px-4 text-sm outline-none transition focus:border-[var(--color-primary-light)] focus:ring-2 focus:ring-sky-100"
          />
          {errors.name ? (
            <p className="mt-1.5 text-sm text-rose-600">{errors.name.message}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="register-email" className="mb-1.5 block text-sm font-medium">
            Email
          </label>
          <input
            id="register-email"
            type="email"
            autoComplete="email"
            placeholder="nume@exemplu.md"
            {...register("email")}
            className="h-11 w-full rounded-xl border border-black/10 bg-white px-4 text-sm outline-none transition focus:border-[var(--color-primary-light)] focus:ring-2 focus:ring-sky-100"
          />
          {errors.email ? (
            <p className="mt-1.5 text-sm text-rose-600">{errors.email.message}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="register-password" className="mb-1.5 block text-sm font-medium">
            Parolă
          </label>
          <input
            id="register-password"
            type="password"
            autoComplete="new-password"
            placeholder="Minim 8 caractere"
            {...register("password")}
            className="h-11 w-full rounded-xl border border-black/10 bg-white px-4 text-sm outline-none transition focus:border-[var(--color-primary-light)] focus:ring-2 focus:ring-sky-100"
          />
          {errors.password ? (
            <p className="mt-1.5 text-sm text-rose-600">{errors.password.message}</p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="register-confirm-password"
            className="mb-1.5 block text-sm font-medium"
          >
            Confirmă parola
          </label>
          <input
            id="register-confirm-password"
            type="password"
            autoComplete="new-password"
            placeholder="Repetă parola"
            {...register("confirmPassword")}
            className="h-11 w-full rounded-xl border border-black/10 bg-white px-4 text-sm outline-none transition focus:border-[var(--color-primary-light)] focus:ring-2 focus:ring-sky-100"
          />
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
          {disabled ? "Se creează contul..." : "Creează cont"}
        </button>
      </form>
    </div>
  );
}
