import { z } from "zod";

const phoneInputSchema = z
  .string()
  .trim()
  .max(20, "Telefonul poate avea cel mult 20 de caractere.")
  .refine((value) => value.length === 0 || value.length >= 6, {
    message: "Introdu un număr de telefon valid.",
  });

const optionalTextInput = (max: number) =>
  z.string().trim().max(max, `Câmpul poate avea cel mult ${max} de caractere.`);

export const accountProfileFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Numele trebuie să aibă cel puțin 2 caractere.")
    .max(80, "Numele poate avea cel mult 80 de caractere."),
  email: z.string().trim().email("Email invalid."),
  phone: phoneInputSchema,
});

export const updateAccountProfileSchema = z.object({
  phone: phoneInputSchema.transform((value) => value || null),
});

export const accountAddressFormSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Numele destinatarului este obligatoriu.")
    .max(255, "Numele poate avea cel mult 255 de caractere."),
  phone: z
    .string()
    .trim()
    .min(6, "Telefonul de livrare este obligatoriu.")
    .max(20, "Telefonul poate avea cel mult 20 de caractere."),
  street: z
    .string()
    .trim()
    .min(3, "Adresa este obligatorie.")
    .max(500, "Adresa poate avea cel mult 500 de caractere."),
  city: z
    .string()
    .trim()
    .min(2, "Localitatea este obligatorie.")
    .max(100, "Localitatea poate avea cel mult 100 de caractere."),
  region: optionalTextInput(100),
  postalCode: optionalTextInput(20),
  country: z
    .string()
    .trim()
    .min(2, "Țara este obligatorie.")
    .max(100, "Țara poate avea cel mult 100 de caractere."),
});

export const updateDefaultAddressSchema = accountAddressFormSchema.extend({
  region: optionalTextInput(100).transform((value) => value || null),
  postalCode: optionalTextInput(20).transform((value) => value || null),
});

export type AccountProfileFormInput = z.infer<typeof accountProfileFormSchema>;
export type UpdateAccountProfileInput = z.input<typeof updateAccountProfileSchema>;
export type AccountAddressFormInput = z.infer<typeof accountAddressFormSchema>;
export type UpdateDefaultAddressInput = z.input<typeof updateDefaultAddressSchema>;
