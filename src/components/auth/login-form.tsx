"use client";

import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { signInWithCredentials } from "@/actions/auth";
import { Notice } from "@/components/ui/notice";
import { TextField } from "@/components/ui/text-field";
import { signInSchema, type SignInInput } from "@/lib/validations/auth";
import { GoogleSignInButton } from "./google-sign-in-button";
import { PasswordField } from "./password-field";

type LoginFormProps = {
  callbackURL: string;
  notice?: string | null;
  redirectTo: string;
};

export function LoginForm({
  callbackURL,
  notice,
  redirectTo,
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
        const result = await signInWithCredentials(values);

        if (!result.ok) {
          setFormError(result.message);
          return;
        }

        router.replace(result.redirectTo);
        router.refresh();
      } catch (err) {
        setFormError(
          err instanceof Error
            ? err.message
            : "Autentificarea a eșuat. Încearcă din nou.",
        );
      }
    });
  });

  const disabled = isPending || isSubmitting;

  return (
    <div>
      {notice && (
        <Notice kind="success" className="mb-5">
          {notice}
        </Notice>
      )}
      {formError && (
        <Notice kind="error" className="mb-5">
          {formError}
        </Notice>
      )}

      <form className="grid gap-5" onSubmit={onSubmit} noValidate>
        <input type="hidden" value={redirectTo} {...register("redirectTo")} />
        <TextField
          label="Email"
          type="email"
          required
          autoComplete="email"
          error={errors.email?.message}
          {...register("email")}
        />
        <div>
          <PasswordField
            label="Parolă"
            autoComplete="current-password"
            error={errors.password?.message}
            {...register("password")}
          />
          <Link
            href="/resetare-parola"
            className="mt-1 inline-block py-2 text-[15px] font-semibold underline underline-offset-4"
          >
            Ai uitat parola?
          </Link>
        </div>
        <button type="submit" disabled={disabled} className="btn btn-primary h-14 w-full text-[17px]">
          {disabled ? "Intrăm în cont..." : "Intră în cont"}
        </button>
      </form>

      <div className="my-6 flex items-center gap-4 text-[15px] text-[var(--color-text-muted)]">
        <span className="h-px flex-1 bg-[var(--color-primary)]/15" />
        sau
        <span className="h-px flex-1 bg-[var(--color-primary)]/15" />
      </div>

      <GoogleSignInButton callbackURL={callbackURL} />
    </div>
  );
}
