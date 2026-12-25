"use server";

import { after } from "next/server";
import { auth } from "@/lib/auth/server";
import { getSafeRedirectPath } from "@/lib/auth/redirects";
import { sendWelcomeEmail } from "@/lib/email/send";
import { SITE_URL } from "@/lib/email/client";
import { requireRateLimit } from "@/lib/rate-limit";
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  signInSchema,
  signUpSchema,
  type ForgotPasswordInput,
  type ResetPasswordInput,
  type SignInInput,
  type SignUpInput,
} from "@/lib/validations/auth";

type AuthSuccessState = {
  ok: true;
  message?: string;
  redirectTo: string;
};

type AuthErrorState = {
  ok: false;
  fieldErrors?: Partial<Record<keyof SignInInput | keyof SignUpInput, string[]>>;
  message: string;
};

export type AuthActionState = AuthSuccessState | AuthErrorState;

function getSignInErrorMessage(message?: string) {
  if (!message) {
    return "Autentificarea a eșuat. Verifică datele și încearcă din nou.";
  }

  return "Emailul sau parola sunt incorecte.";
}

function getSignUpErrorMessage(message?: string) {
  if (!message) {
    return "Contul nu a putut fi creat. Încearcă din nou.";
  }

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

export async function signInWithCredentials(
  values: SignInInput,
): Promise<AuthActionState> {
  const limit = await requireRateLimit("auth");
  if (!limit.success) {
    return { ok: false, message: limit.message };
  }

  const parsed = signInSchema.safeParse(values);

  if (!parsed.success) {
    return {
      ok: false,
      fieldErrors: parsed.error.flatten().fieldErrors,
      message: "Completează corect câmpurile marcate.",
    };
  }

  // Per address too, so nobody can lock someone else out of their account.
  const attempts = await requireRateLimit("signIn", {
    identifier: `email:${parsed.data.email.toLowerCase()}`,
    perIp: true,
  });
  if (!attempts.success) {
    return {
      ok: false,
      message: "Prea multe încercări. Încearcă din nou peste 15 minute.",
    };
  }

  const redirectTo = getSafeRedirectPath(parsed.data.redirectTo);
  const { error } = await auth.signIn.email({
    email: parsed.data.email,
    password: parsed.data.password,
    rememberMe: true,
  });

  if (error) {
    return {
      ok: false,
      message: getSignInErrorMessage(error.message),
    };
  }

  return {
    ok: true,
    redirectTo,
  };
}

export async function signUpWithCredentials(
  values: SignUpInput,
): Promise<AuthActionState> {
  const limit = await requireRateLimit("auth");
  if (!limit.success) {
    return { ok: false, message: limit.message };
  }

  const parsed = signUpSchema.safeParse(values);

  if (!parsed.success) {
    return {
      ok: false,
      fieldErrors: parsed.error.flatten().fieldErrors,
      message: "Completează corect câmpurile marcate.",
    };
  }

  const redirectTo = getSafeRedirectPath(parsed.data.redirectTo);
  const { error, data } = await auth.signUp.email({
    name: parsed.data.name,
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    return {
      ok: false,
      message: getSignUpErrorMessage(error.message),
    };
  }

  // after(): the server may stop as soon as the response is sent.
  after(() =>
    sendWelcomeEmail(parsed.data.email, {
      name: parsed.data.name,
      email: parsed.data.email,
    }),
  );

  return {
    ok: true,
    redirectTo: data?.token ? redirectTo : "/autentificare?created=1",
    message: data?.token
      ? "Contul a fost creat și ești autentificat."
      : "Contul a fost creat. Verifică emailul dacă Neon Auth solicită confirmarea adresei.",
  };
}

export async function signOutUser() {
  await auth.signOut();
}

type ForgotPasswordState =
  | { ok: true; message: string }
  | { ok: false; message: string; fieldErrors?: Partial<Record<keyof ForgotPasswordInput, string[]>> };

export async function requestPasswordReset(
  values: ForgotPasswordInput,
): Promise<ForgotPasswordState> {
  const limit = await requireRateLimit("auth");
  if (!limit.success) {
    return { ok: false, message: limit.message };
  }

  const parsed = forgotPasswordSchema.safeParse(values);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Introdu o adresă de email validă.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const redirectTo = `${SITE_URL}/resetare-parola`;

  // Same answer when blocked: it must not reveal whether the account exists.
  const emailLimit = await requireRateLimit("emailTo", {
    identifier: `email:${parsed.data.email.toLowerCase()}`,
  });

  try {
    if (emailLimit.success) {
      await auth.requestPasswordReset({
        email: parsed.data.email,
        redirectTo,
      });
    }
  } catch (err) {
    console.error("[auth] requestPasswordReset failed", err);
  }

  return {
    ok: true,
    message:
      "Dacă adresa este asociată unui cont, vei primi un email cu instrucțiuni pentru resetarea parolei.",
  };
}

type ResetPasswordState =
  | { ok: true; message: string }
  | { ok: false; message: string; fieldErrors?: Partial<Record<keyof ResetPasswordInput, string[]>> };

export async function resetPasswordWithToken(
  values: ResetPasswordInput,
): Promise<ResetPasswordState> {
  const limit = await requireRateLimit("auth");
  if (!limit.success) {
    return { ok: false, message: limit.message };
  }

  const parsed = resetPasswordSchema.safeParse(values);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Completează corect câmpurile marcate.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  if (!parsed.data.token) {
    return {
      ok: false,
      message:
        "Linkul de resetare este invalid sau a expirat. Solicită un link nou.",
    };
  }

  try {
    const result = await auth.resetPassword({
      token: parsed.data.token,
      newPassword: parsed.data.password,
    });

    if (result?.error) {
      return {
        ok: false,
        message:
          "Linkul de resetare este invalid sau a expirat. Solicită un link nou.",
      };
    }
  } catch (err) {
    console.error("[auth] resetPassword failed", err);
    return {
      ok: false,
      message: "Nu am putut reseta parola. Încearcă din nou.",
    };
  }

  return {
    ok: true,
    message: "Parola a fost actualizată. Te poți autentifica acum.",
  };
}
