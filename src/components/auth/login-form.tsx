"use client";

import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { authClient } from "@/lib/auth/client";
import { getSignInErrorMessage } from "@/lib/auth/error-messages";
import { getSafeRedirectPath } from "@/lib/auth/redirects";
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
  const [showPassword, setShowPassword] = useState(false);
  const [isPending, startTransition] = useTransition();
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
  } = useForm<SignInInput>({
    defaultValues: { email: "", password: "", redirectTo },
    resolver: zodResolver(signInSchema),
  });

  const onSubmit = handleSubmit((values) => {
    setFormError(null);

    startTransition(async () => {
      try {
        const { error } = await authClient.signIn.email({
          email: values.email,
          password: values.password,
        });

        if (error) {
          setFormError(getSignInErrorMessage(error.message));
          return;
        }

        const safeRedirect = getSafeRedirectPath(values.redirectTo);
        router.replace(safeRedirect);
        router.refresh();
      } catch (err) {
        setFormError(
          getSignInErrorMessage(err instanceof Error ? err.message : null),
        );
      }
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
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Parola ta"
              {...register("password")}
              className={`h-11 w-full rounded-xl px-4 pr-12 text-sm outline-none transition focus:ring-2 ${
                isInverted
                  ? "border border-white/15 bg-white text-[var(--color-primary)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-secondary)] focus:ring-cyan-200/40"
                  : "border border-black/10 bg-white focus:border-[var(--color-primary-light)] focus:ring-sky-100"
              }`}
            />
            <button
              type="button"
              aria-label={showPassword ? "Ascunde parola" : "Afișează parola"}
              aria-pressed={showPassword}
              onClick={() => setShowPassword((current) => !current)}
              className={`absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-xl transition focus:outline-none focus:ring-2 focus:ring-inset ${
                isInverted
                  ? "text-[var(--color-primary)]/70 hover:text-[var(--color-primary)] focus:ring-cyan-200/40"
                  : "text-[var(--color-text-soft)] hover:text-[var(--color-primary)] focus:ring-sky-100"
              }`}
            >
              {showPassword ? <EyeOff className="size-4.5" /> : <Eye className="size-4.5" />}
            </button>
          </div>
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
          {disabled ? "Se autentifică..." : "Intră în cont"}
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
