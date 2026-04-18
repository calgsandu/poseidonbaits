"use server";

import { auth } from "@/lib/auth/server";
import { getSafeRedirectPath } from "@/lib/auth/redirects";
import {
  signInSchema,
  signUpSchema,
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
  const parsed = signInSchema.safeParse(values);

  if (!parsed.success) {
    return {
      ok: false,
      fieldErrors: parsed.error.flatten().fieldErrors,
      message: "Completează corect câmpurile marcate.",
    };
  }

  const redirectTo = getSafeRedirectPath(parsed.data.redirectTo);
  const { error } = await auth.signIn.email({
    email: parsed.data.email,
    password: parsed.data.password,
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
