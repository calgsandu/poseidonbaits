import { z } from "zod";
import { aboutExtrasSchema } from "@/lib/about-page";
import { partnerStoresSchema } from "@/lib/partner-stores";
import { SITE_PAGES } from "@/lib/site-pages";

// Editor HTML: the tags count too, so allow more than the visible text needs.
const richTextSchema = z
  .string()
  .trim()
  .max(20000, "Textul este prea lung.");

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const slugSchema = z
  .string()
  .trim()
  .min(2, "Slug-ul trebuie să aibă cel puțin 2 caractere.")
  .max(255, "Slug-ul poate avea cel mult 255 de caractere.")
  .regex(slugRegex, "Slug-ul poate conține doar litere mici, cifre și cratime.");

export const categoryFormSchema = z.object({
  name: z.string().trim().min(2, "Numele este obligatoriu.").max(255),
  slug: slugSchema,
  description: z.string().trim().max(2000).optional().or(z.literal("")),
  imageUrl: z.string().trim().url("URL invalid.").optional().or(z.literal("")),
  parentId: z
    .union([z.coerce.number().int().positive(), z.literal("")])
    .optional(),
  sortOrder: z.coerce.number().int().min(0).default(0),
  isVisible: z.coerce.boolean().default(true),
  seoTitle: z.string().trim().max(255).optional().or(z.literal("")),
  seoDescription: z.string().trim().max(500).optional().or(z.literal("")),
});

export type CategoryFormInput = z.infer<typeof categoryFormSchema>;

export const optionTypeFormSchema = z.object({
  name: z.string().trim().min(2, "Numele este obligatoriu.").max(100),
  slug: slugSchema.max(100),
});

export type OptionTypeFormInput = z.infer<typeof optionTypeFormSchema>;

export const optionValueFormSchema = z.object({
  optionTypeId: z.coerce.number().int().positive(),
  value: z.string().trim().min(1, "Valoarea este obligatorie.").max(100),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

export type OptionValueFormInput = z.infer<typeof optionValueFormSchema>;

export const productFormSchema = z.object({
  name: z.string().trim().min(2, "Numele este obligatoriu.").max(255),
  slug: slugSchema,
  description: richTextSchema.optional(),
  categoryId: z
    .union([z.coerce.number().int().positive(), z.literal("")])
    .optional(),
  basePrice: z.coerce.number().min(0, "Prețul nu poate fi negativ."),
  compareAtPrice: z
    .union([z.coerce.number().min(0), z.literal("")])
    .optional(),
  weight: z.string().trim().max(50).optional().or(z.literal("")),
  isActive: z.coerce.boolean().default(true),
  isFeatured: z.coerce.boolean().default(false),
  isNew: z.coerce.boolean().default(false),
  isPromotion: z.coerce.boolean().default(false),
  promotionLabel: z.string().trim().max(100).optional().or(z.literal("")),
  promotionDescription: z.string().trim().max(500).optional().or(z.literal("")),
  sortOrder: z.coerce.number().int().min(0).default(0),
  seoTitle: z.string().trim().max(255).optional().or(z.literal("")),
  seoDescription: z.string().trim().max(500).optional().or(z.literal("")),
});

export type ProductFormInput = z.infer<typeof productFormSchema>;

export const productVariantFormSchema = z.object({
  productId: z.string().uuid(),
  sku: z.string().trim().max(100).optional().or(z.literal("")),
  price: z.coerce.number().min(0),
  compareAtPrice: z
    .union([z.coerce.number().min(0), z.literal("")])
    .optional(),
  stock: z.coerce.number().int().min(0).default(0),
  isActive: z.coerce.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).default(0),
  optionValueIds: z.array(z.coerce.number().int().positive()).default([]),
});

export const variantBasicsSchema = productVariantFormSchema.pick({
  price: true,
  stock: true,
  isActive: true,
  sku: true,
});

export type ProductVariantFormInput = z.infer<typeof productVariantFormSchema>;

export const blogPostFormSchema = z.object({
  title: z.string().trim().min(2, "Titlul este obligatoriu.").max(255),
  slug: slugSchema,
  excerpt: z.string().trim().max(500).optional().or(z.literal("")),
  content: z
    .string()
    .trim()
    .min(10, "Conținutul este obligatoriu.")
    .max(100000, "Textul este prea lung."),
  coverImageUrl: z.string().trim().url().optional().or(z.literal("")),
  status: z.enum(["draft", "published", "archived"]).default("draft"),
  seoTitle: z.string().trim().max(255).optional().or(z.literal("")),
  seoDescription: z.string().trim().max(500).optional().or(z.literal("")),
});

export type BlogPostFormInput = z.infer<typeof blogPostFormSchema>;

export const catchFormSchema = z.object({
  imageUrl: z.string().trim().url("URL invalid."),
  imagePublicId: z.string().trim().min(1).max(255),
  fishType: z.string().trim().max(100).optional().or(z.literal("")),
  weight: z.string().trim().max(50).optional().or(z.literal("")),
  description: z.string().trim().max(2000).optional().or(z.literal("")),
  caughtBy: z.string().trim().max(255).optional().or(z.literal("")),
  caughtAt: z.string().trim().optional().or(z.literal("")),
  location: z.string().trim().max(255).optional().or(z.literal("")),
  isFeatured: z.coerce.boolean().default(false),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

export type CatchFormInput = z.infer<typeof catchFormSchema>;

export const sitePageFormSchema = z.object({
  slug: z.enum(SITE_PAGES.map((page) => page.slug)),
  content: richTextSchema.min(1, "Scrie un text."),
  announce: z.boolean(),
  // Only sent by the "Despre noi" form.
  about: aboutExtrasSchema.optional(),
  // Only sent by the "Magazine partenere" form.
  stores: partnerStoresSchema.optional(),
});

export type SitePageFormInput = z.infer<typeof sitePageFormSchema>;

export const settingsSchema = z.object({
  shipping_cost_default: z.string().max(20),
  free_shipping_threshold: z.string().max(20),
  social_facebook: z.string().max(300),
  social_instagram: z.string().max(300),
  social_whatsapp: z.string().max(300),
});

export type SettingsInput = z.infer<typeof settingsSchema>;
