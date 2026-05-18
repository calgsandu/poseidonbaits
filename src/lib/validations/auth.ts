import { z } from "zod";

const passwordSchema = z
  .string()
  .min(8, "Parola trebuie să aibă cel puțin 8 caractere.")
  .max(72, "Parola trebuie să aibă cel mult 72 de caractere.")
  .regex(/[A-Za-z]/, "Parola trebuie să conțină cel puțin o literă.")
  .regex(/\d/, "Parola trebuie să conțină cel puțin o cifră.");

export const signInSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Emailul este obligatoriu.")
    .email("Introdu o adresă de email validă."),
  password: z.string().min(1, "Parola este obligatorie."),
  redirectTo: z.string().optional(),
});

export const signUpSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Numele trebuie să aibă cel puțin 2 caractere.")
      .max(80, "Numele poate avea cel mult 80 de caractere."),
    email: z
      .string()
      .trim()
      .min(1, "Emailul este obligatoriu.")
      .email("Introdu o adresă de email validă."),
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Confirmarea parolei este obligatorie."),
    redirectTo: z.string().optional(),
  })
  .refine((value) => value.password === value.confirmPassword, {
    path: ["confirmPassword"],
    message: "Parolele nu coincid.",
  });

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Emailul este obligatoriu.")
    .email("Introdu o adresă de email validă."),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().min(1, "Token lipsă sau invalid."),
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Confirmarea parolei este obligatorie."),
  })
  .refine((value) => value.password === value.confirmPassword, {
    path: ["confirmPassword"],
    message: "Parolele nu coincid.",
  });

export type SignInInput = z.infer<typeof signInSchema>;
export type SignUpInput = z.infer<typeof signUpSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
