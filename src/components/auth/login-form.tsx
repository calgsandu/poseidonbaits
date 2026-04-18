"use client";

import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { signInWithCredentials } from "@/actions/auth";
import { signInSchema, type SignInInput } from "@/lib/validations/auth";
import { GoogleSignInButton } from "./google-sign-in-button";

type LoginFormProps = {
  callbackURL: string;
  notice?: string | null;
  redirectTo: string;
  variant?: "default" | "inverted";
};

export function LoginForm({
  callbackURL,
  notice,
  redirectTo,
  variant = "default",
}: LoginFormProps) {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    setError,
  } = useForm<SignInInput>({
    defaultValues: { email: "", password: "", redirectTo },
    resolver: zodResolver(signInSchema),
  });

  const onSubmit = handleSubmit((values) => {
    setFormError(null);

    startTransition(async () => {
      const result = await signInWithCredentials(values);

      if (!result.ok) {
        setFormError(result.message);
        for (const [field, messages] of Object.entries(result.fieldErrors ?? {})) {
          if (!messages?.[0]) continue;
          setError(field as keyof SignInInput, { message: messages[0], type: "server" });
        }
        return;
      }

      router.replace(result.redirectTo);
      router.refresh();
    });
  });

  const disabled = isPending || isSubmitting;
  const isInverted = variant === "inverted";

  return (
    <div>
      {notice ? (
        <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {notice}
        </div>
      ) : null}

      {formError ? (
        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {formError}
        </div>
      ) : null}

      <form className="space-y-4" onSubmit={onSubmit} noValidate>
        <input type="hidden" value={redirectTo} {...register("redirectTo")} />

        <div>
          <label
            htmlFor="login-email"
            className={`mb-1.5 block text-sm font-medium ${
              isInverted ? "text-white/90" : ""
            }`}
          >
            Email
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="nume@exemplu.md"
            {...register("email")}
            className={`h-11 w-full rounded-xl px-4 text-sm outline-none transition focus:ring-2 ${
              isInverted
                ? "border border-white/15 bg-white text-[var(--color-primary)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-secondary)] focus:ring-cyan-200/40"
                : "border border-black/10 bg-white focus:border-[var(--color-primary-light)] focus:ring-sky-100"
            }`}
          />
          {errors.email ? (
            <p className="mt-1.5 text-sm text-rose-600">{errors.email.message}</p>
          ) : null}
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="login-password"
              className={`block text-sm font-medium ${isInverted ? "text-white/90" : ""}`}
            >
              Parolă
            </label>
            <Link
              href="/resetare-parola"
              className={`text-xs transition ${
                isInverted
                  ? "text-white/72 hover:text-[var(--color-secondary)]"
                  : "text-[var(--color-primary-light)] hover:text-[var(--color-primary)]"
              }`}
            >
              Ai uitat parola?
            </Link>
          </div>
          <input
            id="login-password"
            type="password"
            autoComplete="current-password"
            placeholder="Parola ta"
            {...register("password")}
            className={`h-11 w-full rounded-xl px-4 text-sm outline-none transition focus:ring-2 ${
              isInverted
                ? "border border-white/15 bg-white text-[var(--color-primary)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-secondary)] focus:ring-cyan-200/40"
                : "border border-black/10 bg-white focus:border-[var(--color-primary-light)] focus:ring-sky-100"
            }`}
          />
          {errors.password ? (
            <p className="mt-1.5 text-sm text-rose-600">{errors.password.message}</p>
          ) : null}
        </div>

        <button
          type="submit"
          disabled={disabled}
          className={`h-11 w-full rounded-xl text-sm font-semibold uppercase tracking-wide transition disabled:cursor-not-allowed disabled:opacity-60 ${
            isInverted
              ? "bg-white text-[var(--color-primary)] hover:bg-[var(--color-surface)]"
              : "bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-hover)]"
          }`}
        >
          {disabled ? "Se verifică..." : "Intră în cont"}
        </button>
      </form>

      <div
        className={`my-5 flex items-center gap-3 text-xs uppercase tracking-[0.2em] ${
          isInverted ? "text-white/50" : "text-[var(--color-text-soft)]"
        }`}
      >
        <span className={`h-px flex-1 ${isInverted ? "bg-white/15" : "bg-black/10"}`} />
        sau
        <span className={`h-px flex-1 ${isInverted ? "bg-white/15" : "bg-black/10"}`} />
      </div>

      <GoogleSignInButton callbackURL={callbackURL} />
    </div>
  );
}
