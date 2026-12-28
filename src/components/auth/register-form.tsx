"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { signUpWithCredentials } from "@/actions/auth";
import { Notice } from "@/components/ui/notice";
import { TextField } from "@/components/ui/text-field";
import { signUpSchema, type SignUpInput } from "@/lib/validations/auth";
import { GoogleSignInButton } from "./google-sign-in-button";
import { PasswordField } from "./password-field";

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
      try {
        const result = await signUpWithCredentials(values);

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
            : "Contul nu a putut fi creat. Încearcă din nou.",
        );
      }
    });
  });

  const disabled = isPending || isSubmitting;

  return (
    <div>
      {formError && (
        <Notice kind="error" className="mb-5">
          {formError}
        </Notice>
      )}

      <GoogleSignInButton callbackURL={callbackURL} />

      <div className="my-6 flex items-center gap-4 text-[15px] text-[var(--color-text-muted)]">
        <span className="h-px flex-1 bg-[var(--color-primary)]/15" />
        sau
        <span className="h-px flex-1 bg-[var(--color-primary)]/15" />
      </div>

      <form className="grid gap-5" onSubmit={onSubmit} noValidate>
        <input type="hidden" value={redirectTo} {...register("redirectTo")} />
        <TextField
          label="Nume"
          required
          autoComplete="name"
          error={errors.name?.message}
          {...register("name")}
        />
        <TextField
          label="Email"
          type="email"
          required
          autoComplete="email"
          error={errors.email?.message}
          {...register("email")}
        />
        <PasswordField
          label="Parolă"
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
          {disabled ? "Facem contul..." : "Fă-ți cont"}
        </button>
      </form>
    </div>
  );
}
