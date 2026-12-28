import "dotenv/config";
import { and, eq, inArray, notInArray } from "drizzle-orm";
import { confirmTarget } from "./confirm-target";
import { db } from "./index";
import {
  blogPostTags,
  blogPosts,
  blogTags,
  categories,
  categoryOptionTypes,
  catchesGallery,
  productImages,
  productVariantOptions,
  productVariants,
  products,
  variantOptionTypes,
  variantOptionValues,
} from "./schema";

// ─── helpers ───────────────────────────────────────────────────────────────

function toSlug(s: string) {
  return s
    .toLowerCase()
    .replace(/ă|â/g, "a")
    .replace(/î/g, "i")
    .replace(/ș|ş/g, "s")
    .replace(/ț|ţ/g, "t")
    .replace(/&/g, "si")
    .replace(/\//g, "-")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// ─── types ──────────────────────────────────────────────────────────────────

type OptionTypeSeed = { name: string; slug: string; values: string[] };

type CategorySeed = {
  name: string;
  slug: string;
  parentSlug?: string;
  description: string;
  sortOrder: number;
  optionTypeSlugs: string[];
};

type VariantSeed = {
  price: number;
  stock?: number;
  options: Array<{ typeSlug: string; value: string }>;
};

type ProductSeed = {
  name: string;
  slug: string;
  categorySlug: string;
  description: string;
  basePrice: number;
  compareAtPrice?: number;
  isFeatured?: boolean;
  isNew?: boolean;
  isPromotion?: boolean;
  promotionLabel?: string;
  weight?: string;
  imageUrl: string;
  variants: VariantSeed[];
};

// ─── option types ────────────────────────────────────────────────────────────

const OPTION_TYPES: OptionTypeSeed[] = [
  {
    name: "Diametru",
    slug: "diametru",
    values: [
      "5-7 mm bandum",
      "8 mm",
      "8 mm dumbells",
      "10 mm",
      "10 mm dumbells",
      "12 mm",
      "14 mm",
      "16 mm",
      "20 mm",
      "24 mm",
    ],
  },
  {
    name: "Tip",
    slug: "tip",
    values: [
      "TARE",
      "TARE GLAZURATE",
      "HALF-HALF",
      "SOLUBILE",
      "Standard",
      "Mixed",
      "Large",
      "Sălbatică XXL",
    ],
  },
  {
    name: "Gramaj",
    slug: "gramaj",
    values: ["250 gr", "0.8 kg", "1 kg", "1.3 kg", "3 kg", "20 kg/box", "1 l"],
  },
  {
    name: "Volum",
    slug: "volum",
    values: ["30 ml", "250 ml", "500 ml"],
  },
];

// ─── categories ─────────────────────────────────────────────────────────────

const CATEGORIES: CategorySeed[] = [
  // ── top-level ──────────────────────────────────────────────────────────────
  {
    name: "Pop-ups",
    slug: "pop-ups",
    description: "Nadă flotantă pentru prezentări perfecte, testată în competiții.",
    sortOrder: 10,
    optionTypeSlugs: ["diametru"],
  },
  {
    name: "Wafters",
    slug: "wafters",
    description: "Nadă neutru-echilibrată, ideală pentru montaje pop-up sensibile.",
    sortOrder: 20,
    optionTypeSlugs: ["diametru"],
  },
  {
    name: "Alune Tigrate",
    slug: "alune-tigrate",
    description: "Alune tigrate, semințe preparate și produse derivate pentru carp.",
    sortOrder: 30,
    optionTypeSlugs: [],
  },
  {
    name: "Boilies de Cârlig",
    slug: "boilies-carlig",
    description: "Boilies de cârlig Competition, testate în regim de competiție.",
    sortOrder: 40,
    optionTypeSlugs: ["tip", "diametru"],
  },
  {
    name: "Cânepă",
    slug: "canepa",
    description: "Semințe de cânepă și derivate pentru momire.",
    sortOrder: 50,
    optionTypeSlugs: ["gramaj"],
  },
  {
    name: "Mix pentru PVA",
    slug: "mix-pva",
    description: "Mixuri uscate pentru săculeți și pungi PVA.",
    sortOrder: 60,
    optionTypeSlugs: ["gramaj"],
  },
  {
    name: "Boilies pentru Nădit",
    slug: "boilies-nadit",
    description: "Boilies pentru nădire în cantități mari — solubil, semi-solubil și tare.",
    sortOrder: 70,
    optionTypeSlugs: [],
  },
  {
    name: "Pelete",
    slug: "pelete",
    description: "Pelete aromate pentru nădire și PVA.",
    sortOrder: 80,
    optionTypeSlugs: [],
  },
  {
    name: "Pastă Solubilă",
    slug: "pasta-solubila",
    description: "Pastă solubilă pentru îmbrăcarea momelilor.",
    sortOrder: 90,
    optionTypeSlugs: ["gramaj"],
  },
  {
    name: "Aditivi Lichizi",
    slug: "aditivi-lichizi",
    description: "Melasă, CSL, sirop de porumb și aditivi lichizi aromatizați.",
    sortOrder: 100,
    optionTypeSlugs: [],
  },
  {
    name: "Arome Spray",
    slug: "arome-spray",
    description: "Arome lichide concentrate spray 30 ml.",
    sortOrder: 110,
    optionTypeSlugs: ["volum"],
  },

  // ── Alune Tigrate ► subcategories ─────────────────────────────────────────
  {
    name: "Tigernuts Uscate",
    slug: "tigernuts-uscate",
    parentSlug: "alune-tigrate",
    description: "Alune tigrate uscate Standard, Mixed și Large.",
    sortOrder: 31,
    optionTypeSlugs: ["tip", "gramaj"],
  },
  {
    name: "Alune pentru Cârlig",
    slug: "alune-carlig",
    parentSlug: "alune-tigrate",
    description: "Alune tigrate aromatizate, borcan 120 gr vacuum.",
    sortOrder: 32,
    optionTypeSlugs: ["tip"],
  },
  {
    name: "Produse Derivate",
    slug: "derivate-alune",
    parentSlug: "alune-tigrate",
    description: "Extract, făină, spărtură și mixuri din alune tigrate preparate.",
    sortOrder: 33,
    optionTypeSlugs: ["gramaj"],
  },

  // ── Boilies pentru Nădit ► subcategories ──────────────────────────────────
  {
    name: "Solubil 24mm",
    slug: "boilies-nadit-solubil",
    parentSlug: "boilies-nadit",
    description: "Boilies pentru nădit solubil 24 mm.",
    sortOrder: 71,
    optionTypeSlugs: ["gramaj"],
  },
  {
    name: "Semi-Solubil",
    slug: "boilies-nadit-semi-solubil",
    parentSlug: "boilies-nadit",
    description: "Boilies pentru nădit semi-solubil 20 mm și 24 mm.",
    sortOrder: 72,
    optionTypeSlugs: ["diametru", "gramaj"],
  },
  {
    name: "Tare",
    slug: "boilies-nadit-tare",
    parentSlug: "boilies-nadit",
    description: "Boilies pentru nădit tare 16 mm, 20 mm, 24 mm.",
    sortOrder: 73,
    optionTypeSlugs: ["diametru", "gramaj"],
  },
  {
    name: "Tare Melci",
    slug: "boilies-nadit-tare-melci",
    parentSlug: "boilies-nadit",
    description: "Boilies pentru nădit tare melci 16 mm și 20 mm.",
    sortOrder: 74,
    optionTypeSlugs: ["diametru", "gramaj"],
  },

  // ── Pelete ► subcategories ─────────────────────────────────────────────────
  {
    name: "Method Feeder 2-3mm",
    slug: "pelete-method-feeder",
    parentSlug: "pelete",
    description: "Pelete Method Feeder 2-3 mm.",
    sortOrder: 81,
    optionTypeSlugs: ["gramaj"],
  },
  {
    name: "Crap & Amur 4-6mm",
    slug: "pelete-crap-amur",
    parentSlug: "pelete",
    description: "Pelete Method Crap & Amur 4-6 mm.",
    sortOrder: 82,
    optionTypeSlugs: ["gramaj"],
  },

  // ── Aditivi Lichizi ► subcategories ───────────────────────────────────────
  {
    name: "Melasă",
    slug: "melasa",
    parentSlug: "aditivi-lichizi",
    description: "Melasă lichidă în diferite arome.",
    sortOrder: 101,
    optionTypeSlugs: ["volum"],
  },
  {
    name: "CSL",
    slug: "csl",
    parentSlug: "aditivi-lichizi",
    description: "Corn Steep Liquor — atractant proteic puternic.",
    sortOrder: 102,
    optionTypeSlugs: ["volum"],
  },
  {
    name: "Sirop de Porumb",
    slug: "sirop-porumb",
    parentSlug: "aditivi-lichizi",
    description: "Sirop de porumb dulce-atrăgător.",
    sortOrder: 103,
    optionTypeSlugs: ["volum"],
  },
  {
    name: "Aditivi Clasici",
    slug: "aditivi-clasici",
    parentSlug: "aditivi-lichizi",
    description: "Aditivi lichizi clasici în diferite arome.",
    sortOrder: 104,
    optionTypeSlugs: ["volum"],
  },
];

// Slugs that exist in old seed and should be hidden (replaced by new structure)
const OLD_CATEGORY_SLUGS = ["boilies", "groundbait", "feeder", "seminte", "aditivi"];

// ─── products ────────────────────────────────────────────────────────────────

// Pop-ups: each aroma = 1 product, variants = diametru (45 lei each)
const POP_UP_AROMAS = [
  "Duchesse",
  "Mulberry",
  "Mango",
  "Tutti Frutti",
  "Ananas & Banana",
  "Squid & Cranberry",
  "Krill",
  "Usturoi",
  "Piersic & Piper Negru",
  "Trandafir Duo Roz/Orange",
  "Porumb",
  "Bubble Gum Duo Roș/Alb",
  "Fructe de Pădure Duo Roș/Galben",
  "Amur & Novac Flumino",
  "Căpșună Flumino",
];

const POP_UP_DIAMETERS = ["8 mm", "10 mm", "12 mm", "10 mm dumbells"];

const popUpProducts: ProductSeed[] = POP_UP_AROMAS.map((aroma, i) => ({
  name: `Pop-up ${aroma}`,
  slug: `pop-up-${toSlug(aroma)}`,
  categorySlug: "pop-ups",
  description: `Pop-up ${aroma} 22 gr — nadă flotantă testată în competiții.`,
  basePrice: 45,
  isFeatured: i < 3,
  isNew: i === 0,
  weight: "22 gr",
  imageUrl: `/hero${(i % 3) + 1}.png`,
  variants: POP_UP_DIAMETERS.map((d) => ({
    price: 45,
    stock: 20,
    options: [{ typeSlug: "diametru", value: d }],
  })),
}));

// Wafters: each aroma = 1 product, variants = diametru (45 lei each)
// Note: Mulberry #17 has no 5-7mm bandum in pricelist — skipped for that aroma
const WAFTER_AROMAS = [
  "Duchesse",
  "Mulberry",
  "Mango",
  "Tutti Frutti",
  "Ananas & Banana",
  "Squid & Cranberry",
  "Krill",
  "Usturoi",
  "Piersic & Piper Negru",
  "Trandafir Duo Roz/Orange",
  "Porumb",
  "Bubble Gum Duo Roș/Alb",
  "Fructe de Pădure Duo Roș/Galben",
  "Amur & Novac Flumino",
  "Căpșună",
];

const WAFTER_DIAMETERS = ["5-7 mm bandum", "8 mm dumbells", "10 mm dumbells"];

const wafterProducts: ProductSeed[] = WAFTER_AROMAS.map((aroma, i) => ({
  name: `Wafters ${aroma}`,
  slug: `wafters-${toSlug(aroma)}`,
  categorySlug: "wafters",
  description: `Wafters ${aroma} 22 gr — plutire neutră pentru montaje discrete.`,
  basePrice: 45,
  isFeatured: i < 2,
  weight: "22 gr",
  imageUrl: `/hero${(i % 3) + 1}.png`,
  variants: WAFTER_DIAMETERS.map(
    (d) => ({ price: 45, stock: 15, options: [{ typeSlug: "diametru", value: d }] }),
  ),
}));

// Boilies de Cârlig: each aroma = 1 product with 13 variants
// HALF-HALF is 52 lei for Squid&Pruna, Monster Crab, Tiger Nuts; 50 for Squid&Cranberry
function boiliesCarligVariants(halfHalfPrice: number): VariantSeed[] {
  const v: VariantSeed[] = [];
  for (const d of ["10 mm", "14 mm", "16 mm", "20 mm"]) {
    v.push({ price: 50, stock: 15, options: [{ typeSlug: "tip", value: "TARE" }, { typeSlug: "diametru", value: d }] });
  }
  for (const d of ["10 mm", "14 mm", "16 mm", "20 mm"]) {
    v.push({ price: 50, stock: 15, options: [{ typeSlug: "tip", value: "TARE GLAZURATE" }, { typeSlug: "diametru", value: d }] });
  }
  for (const d of ["14 mm", "16 mm", "20 mm"]) {
    v.push({ price: halfHalfPrice, stock: 10, options: [{ typeSlug: "tip", value: "HALF-HALF" }, { typeSlug: "diametru", value: d }] });
  }
  for (const d of ["16 mm", "20 mm"]) {
    v.push({ price: 50, stock: 10, options: [{ typeSlug: "tip", value: "SOLUBILE" }, { typeSlug: "diametru", value: d }] });
  }
  return v;
}

const boiliesCarligProducts: ProductSeed[] = [
  {
    name: "Boilies de Cârlig Squid & Cranberry Competition",
    slug: "boilies-carlig-squid-cranberry",
    categorySlug: "boilies-carlig",
    description: "Boilies de cârlig Squid & Cranberry Competition — profil fishmeal cu note fructate.",
    basePrice: 50,
    isFeatured: true,
    isPromotion: true,
    promotionLabel: "Bestseller",
    weight: "250 gr",
    imageUrl: "/hero1.webp",
    variants: boiliesCarligVariants(50),
  },
  {
    name: "Boilies de Cârlig Squid & Prună & Piper Negru Competition",
    slug: "boilies-carlig-squid-pruna-piper",
    categorySlug: "boilies-carlig",
    description: "Boilies de cârlig Squid & Prună & Piper Negru Competition — combinație câștigătoare.",
    basePrice: 50,
    isFeatured: true,
    weight: "250 gr",
    imageUrl: "/hero2.webp",
    variants: boiliesCarligVariants(52),
  },
  {
    name: "Boilies de Cârlig Monster Crab Competition",
    slug: "boilies-carlig-monster-crab",
    categorySlug: "boilies-carlig",
    description: "Boilies de cârlig Monster Crab Competition — atractant puternic pentru crap mare.",
    basePrice: 50,
    weight: "250 gr",
    imageUrl: "/hero3.webp",
    variants: boiliesCarligVariants(52),
  },
  {
    name: "Boilies de Cârlig Tiger Nuts Competition",
    slug: "boilies-carlig-tiger-nuts",
    categorySlug: "boilies-carlig",
    description: "Boilies de cârlig Tiger Nuts Competition — aromă clasică de alune tigrate.",
    basePrice: 50,
    isNew: true,
    weight: "250 gr",
    imageUrl: "/hero1.webp",
    variants: boiliesCarligVariants(52),
  },
];

// Cânepă: fiecare produs = tip de produs diferit
const canepaProducts: ProductSeed[] = [
  {
    name: "Semințe de Cânepă",
    slug: "seminte-canepa",
    categorySlug: "canepa",
    description: "Semințe de cânepă crude, 1 kg.",
    basePrice: 75,
    weight: "1 kg",
    imageUrl: "/hero2.webp",
    variants: [{ price: 75, stock: 30, options: [{ typeSlug: "gramaj", value: "1 kg" }] }],
  },
  {
    name: "Semințe de Cânepă Preparată",
    slug: "seminte-canepa-preparata",
    categorySlug: "canepa",
    description: "Semințe de cânepă preparate (fierte și fermentate), 1 kg.",
    basePrice: 78,
    weight: "1 kg",
    imageUrl: "/hero3.webp",
    variants: [{ price: 78, stock: 25, options: [{ typeSlug: "gramaj", value: "1 kg" }] }],
  },
  {
    name: "Semințe de Cânepă Preparată Cili",
    slug: "seminte-canepa-preparata-cili",
    categorySlug: "canepa",
    description: "Semințe de cânepă preparate cu extract de chilli, 1 kg.",
    basePrice: 78,
    weight: "1 kg",
    imageUrl: "/hero1.webp",
    variants: [{ price: 78, stock: 25, options: [{ typeSlug: "gramaj", value: "1 kg" }] }],
  },
  {
    name: "Făină de Cânepă Prăjită",
    slug: "faina-canepa-prajita",
    categorySlug: "canepa",
    description: "Făină de cânepă prăjită — atractant nutritiv puternic, 1 kg.",
    basePrice: 80,
    weight: "1 kg",
    imageUrl: "/hero2.webp",
    variants: [{ price: 80, stock: 20, options: [{ typeSlug: "gramaj", value: "1 kg" }] }],
  },
];

// Mix PVA: fiecare aromă = produs separat, variante = gramaj
const MIX_PVA_AROMAS = [
  { name: "Tigernuts Competition", price08: 0, price13: 110 },
  { name: "Squid & Cranberry Competition", price08: 0, price13: 0 },
  { name: "Squid & Prună & Piper Competition", price08: 0, price13: 0 },
  { name: "Monster Crab Competition", price08: 0, price13: 0 },
  { name: "Prună", price08: 0, price13: 0 },
  { name: "Căpșună", price08: 0, price13: 0 },
  { name: "Krill", price08: 0, price13: 0 },
  { name: "Miere & Usturoi", price08: 0, price13: 0 },
];

const mixPvaProducts: ProductSeed[] = MIX_PVA_AROMAS.map((a, i) => ({
  name: `Mix PVA ${a.name}`,
  slug: `mix-pva-${toSlug(a.name)}`,
  categorySlug: "mix-pva",
  description: `Mix uscat pentru săculeți și pungi PVA — ${a.name}.`,
  basePrice: a.price13 > 0 ? a.price13 : a.price08,
  weight: "0.8 kg / 1.3 kg",
  imageUrl: `/hero${(i % 3) + 1}.png`,
  variants: [
    ...(a.price08 > 0 ? [{ price: a.price08, stock: 15, options: [{ typeSlug: "gramaj", value: "0.8 kg" }] }] : [
      { price: 0, stock: 15, options: [{ typeSlug: "gramaj", value: "0.8 kg" }] },
    ]),
    { price: a.price13, stock: 15, options: [{ typeSlug: "gramaj", value: "1.3 kg" }] },
  ],
}));

// Tigernuts Uscate
const tigernutsUscateProducts: ProductSeed[] = [
  {
    name: "Tigernuts Standard",
    slug: "tigernuts-standard",
    categorySlug: "tigernuts-uscate",
    description: "Alune tigrate standard, selectate, uscate.",
    basePrice: 57,
    weight: "1 kg / 20 kg/box",
    imageUrl: "/hero3.webp",
    variants: [
      { price: 57, stock: 50, options: [{ typeSlug: "tip", value: "Standard" }, { typeSlug: "gramaj", value: "1 kg" }] },
      { price: 54, stock: 5, options: [{ typeSlug: "tip", value: "Standard" }, { typeSlug: "gramaj", value: "20 kg/box" }] },
    ],
  },
  {
    name: "Tigernuts Mixed",
    slug: "tigernuts-mixed",
    categorySlug: "tigernuts-uscate",
    description: "Alune tigrate mixed (amestec dimensiuni), uscate.",
    basePrice: 62,
    weight: "1 kg / 20 kg/box",
    imageUrl: "/hero1.webp",
    variants: [
      { price: 62, stock: 40, options: [{ typeSlug: "tip", value: "Mixed" }, { typeSlug: "gramaj", value: "1 kg" }] },
      { price: 59, stock: 5, options: [{ typeSlug: "tip", value: "Mixed" }, { typeSlug: "gramaj", value: "20 kg/box" }] },
    ],
  },
  {
    name: "Tigernuts Large",
    slug: "tigernuts-large",
    categorySlug: "tigernuts-uscate",
    description: "Alune tigrate Large (selectate mari), uscate.",
    basePrice: 0,
    weight: "20 kg/box",
    imageUrl: "/hero2.webp",
    variants: [
      { price: 0, stock: 0, options: [{ typeSlug: "tip", value: "Large" }, { typeSlug: "gramaj", value: "20 kg/box" }] },
    ],
  },
];

// Alune pentru Cârlig: fiecare aromă = produs, variante = tip (Standard / Sălbatică XXL)
const ALUNE_CARLIG_AROMAS = ["Natural", "Scopex", "Ananas", "Mango", "Prună"];

const aluneCarligProducts: ProductSeed[] = ALUNE_CARLIG_AROMAS.map((aroma, i) => ({
  name: `Alune Tigrate pentru Cârlig ${aroma}`,
  slug: `alune-carlig-${toSlug(aroma)}`,
  categorySlug: "alune-carlig",
  description: `Alune tigrate pentru cârlig aromatizate ${aroma} — borcan 120 gr vacuum.`,
  basePrice: 35,
  weight: "120 gr",
  imageUrl: `/hero${(i % 3) + 1}.png`,
  variants: [
    { price: 35, stock: 25, options: [{ typeSlug: "tip", value: "Standard" }] },
    { price: 40, stock: 20, options: [{ typeSlug: "tip", value: "Sălbatică XXL" }] },
  ],
}));

// Produse Derivate din Alune Tigrate
const derivateAluneProducts: ProductSeed[] = [
  {
    name: "Tigernuts Extract",
    slug: "tigernuts-extract",
    categorySlug: "derivate-alune",
    description: "Extract de alune tigrate 1 l — 8 unități per cutie.",
    basePrice: 210,
    weight: "1 l",
    imageUrl: "/hero1.webp",
    variants: [{ price: 210, stock: 20, options: [{ typeSlug: "gramaj", value: "1 l" }] }],
  },
  {
    name: "Făină de Alune Tigrate",
    slug: "faina-alune-tigrate",
    categorySlug: "derivate-alune",
    description: "Făină de alune tigrate, 1 kg.",
    basePrice: 60,
    weight: "1 kg",
    imageUrl: "/hero2.webp",
    variants: [{ price: 60, stock: 30, options: [{ typeSlug: "gramaj", value: "1 kg" }] }],
  },
  {
    name: "Spărtură de Alune Tigrate Standard",
    slug: "spartura-alune-tigrate-standard",
    categorySlug: "derivate-alune",
    description: "Spărtură de alune tigrate Standard, uscate, 1 kg.",
    basePrice: 60,
    weight: "1 kg",
    imageUrl: "/hero3.webp",
    variants: [{ price: 60, stock: 25, options: [{ typeSlug: "gramaj", value: "1 kg" }] }],
  },
  {
    name: "Mix de Alune Tigrate Preparate",
    slug: "mix-alune-tigrate-preparate",
    categorySlug: "derivate-alune",
    description: "Mix de alune tigrate preparate (fierte și fermentate), 1 kg.",
    basePrice: 87,
    weight: "1 kg",
    imageUrl: "/hero1.webp",
    variants: [{ price: 87, stock: 20, options: [{ typeSlug: "gramaj", value: "1 kg" }] }],
  },
  {
    name: "Spărtură de Alune Tigrate Preparate",
    slug: "spartura-alune-tigrate-preparate",
    categorySlug: "derivate-alune",
    description: "Spărtură de alune tigrate preparate, 1 kg.",
    basePrice: 87,
    weight: "1 kg",
    imageUrl: "/hero2.webp",
    variants: [{ price: 87, stock: 20, options: [{ typeSlug: "gramaj", value: "1 kg" }] }],
  },
  {
    name: "Mix de Semințe Preparate",
    slug: "mix-seminte-preparate",
    categorySlug: "derivate-alune",
    description: "Mix de semințe preparate (alune tigrate, porumb, cânepă), 1 kg.",
    basePrice: 30,
    weight: "1 kg",
    imageUrl: "/hero3.webp",
    variants: [{ price: 30, stock: 40, options: [{ typeSlug: "gramaj", value: "1 kg" }] }],
  },
];

// Boilies pentru Nădit: arome × subcategorii
const BOILIES_NADIT_AROMAS = [
  "Căpșună", "Trandafir", "Mango", "Porumb", "Scopex", "Frankfurther",
  "Squid & Fructe de Pădure", "Krill",
  "Tigernuts Competition", "Squid & Cranberry Competition",
  "Squid & Prună & Piper Competition", "Monster Crab Competition",
];

function boiliesNaditVariants(diametre: string[]): VariantSeed[] {
  const v: VariantSeed[] = [];
  for (const d of diametre) {
    v.push({ price: 0, stock: 10, options: [{ typeSlug: "diametru", value: d }, { typeSlug: "gramaj", value: "0.8 kg" }] });
    v.push({ price: 0, stock: 10, options: [{ typeSlug: "diametru", value: d }, { typeSlug: "gramaj", value: "3 kg" }] });
  }
  return v;
}

const boiliesNaditSolubilProducts: ProductSeed[] = BOILIES_NADIT_AROMAS.map((aroma, i) => ({
  name: `Boilies Nădit Solubil ${aroma}`,
  slug: `boilies-nadit-solubil-${toSlug(aroma)}`,
  categorySlug: "boilies-nadit-solubil",
  description: `Boilies pentru nădit solubil 24 mm — ${aroma}.`,
  basePrice: 0,
  weight: "0.8 kg / 3 kg",
  imageUrl: `/hero${(i % 3) + 1}.png`,
  variants: boiliesNaditVariants(["24 mm"]),
}));

const boiliesNaditSemiSolubilProducts: ProductSeed[] = BOILIES_NADIT_AROMAS.map((aroma, i) => ({
  name: `Boilies Nădit Semi-Solubil ${aroma}`,
  slug: `boilies-nadit-semi-solubil-${toSlug(aroma)}`,
  categorySlug: "boilies-nadit-semi-solubil",
  description: `Boilies pentru nădit semi-solubil 20 mm și 24 mm — ${aroma}.`,
  basePrice: 0,
  weight: "0.8 kg / 3 kg",
  imageUrl: `/hero${(i % 3) + 1}.png`,
  variants: boiliesNaditVariants(["20 mm", "24 mm"]),
}));

const boiliesNaditTareProducts: ProductSeed[] = BOILIES_NADIT_AROMAS.map((aroma, i) => ({
  name: `Boilies Nădit Tare ${aroma}`,
  slug: `boilies-nadit-tare-${toSlug(aroma)}`,
  categorySlug: "boilies-nadit-tare",
  description: `Boilies pentru nădit tare 16 mm, 20 mm, 24 mm — ${aroma}.`,
  basePrice: 0,
  weight: "0.8 kg / 3 kg",
  imageUrl: `/hero${(i % 3) + 1}.png`,
  variants: boiliesNaditVariants(["16 mm", "20 mm", "24 mm"]),
}));

const boiliesNaditTareMelciProducts: ProductSeed[] = BOILIES_NADIT_AROMAS.map((aroma, i) => ({
  name: `Boilies Nădit Tare Melci ${aroma}`,
  slug: `boilies-nadit-tare-melci-${toSlug(aroma)}`,
  categorySlug: "boilies-nadit-tare-melci",
  description: `Boilies pentru nădit tare melci 16 mm și 20 mm — ${aroma}.`,
  basePrice: 0,
  weight: "0.8 kg / 3 kg",
  imageUrl: `/hero${(i % 3) + 1}.png`,
  variants: boiliesNaditVariants(["16 mm", "20 mm"]),
}));

// Pelete
const PELETE_AROMAS = [
  "Căpșună", "Trandafir", "Krill", "Mango", "Scopex", "Green Betain Flumino",
  "Squid & Cranberry Competition", "Squid & Prună & Piper Competition",
  "Monster Crab Competition", "Tigernuts Competition",
];

const peleteMethodFeederProducts: ProductSeed[] = PELETE_AROMAS.map((aroma, i) => ({
  name: `Pelete Method Feeder ${aroma}`,
  slug: `pelete-method-feeder-${toSlug(aroma)}`,
  categorySlug: "pelete-method-feeder",
  description: `Pelete Method Feeder 2-3 mm — ${aroma}.`,
  basePrice: 0,
  weight: "0.8 kg / 1 kg",
  imageUrl: `/hero${(i % 3) + 1}.png`,
  variants: [
    { price: 0, stock: 15, options: [{ typeSlug: "gramaj", value: "0.8 kg" }] },
    { price: 0, stock: 15, options: [{ typeSlug: "gramaj", value: "1 kg" }] },
  ],
}));

const peleteCrapAmurProducts: ProductSeed[] = PELETE_AROMAS.map((aroma, i) => ({
  name: `Pelete Crap & Amur ${aroma}`,
  slug: `pelete-crap-amur-${toSlug(aroma)}`,
  categorySlug: "pelete-crap-amur",
  description: `Pelete Method Crap & Amur 4-6 mm — ${aroma}.`,
  basePrice: 0,
  weight: "0.8 kg / 1 kg",
  imageUrl: `/hero${(i % 3) + 1}.png`,
  variants: [
    { price: 0, stock: 15, options: [{ typeSlug: "gramaj", value: "0.8 kg" }] },
    { price: 0, stock: 15, options: [{ typeSlug: "gramaj", value: "1 kg" }] },
  ],
}));

// Pastă Solubilă
const pastaSolubilaProduse: ProductSeed[] = [
  { name: "Pastă Solubilă Squid & Cranberry", slug: "pasta-solubila-squid-cranberry", categorySlug: "pasta-solubila", description: "Pastă solubilă Squid & Cranberry 250 gr.", basePrice: 0, weight: "250 gr", imageUrl: "/hero1.webp", variants: [{ price: 0, stock: 10, options: [{ typeSlug: "gramaj", value: "250 gr" }] }] },
  { name: "Pastă Solubilă Squid & Prună & Piper Negru", slug: "pasta-solubila-squid-pruna-piper", categorySlug: "pasta-solubila", description: "Pastă solubilă Squid & Prună & Piper Negru 250 gr.", basePrice: 0, weight: "250 gr", imageUrl: "/hero2.webp", variants: [{ price: 0, stock: 10, options: [{ typeSlug: "gramaj", value: "250 gr" }] }] },
  { name: "Pastă Solubilă Monster Crab", slug: "pasta-solubila-monster-crab", categorySlug: "pasta-solubila", description: "Pastă solubilă Monster Crab 250 gr.", basePrice: 0, weight: "250 gr", imageUrl: "/hero3.webp", variants: [{ price: 0, stock: 10, options: [{ typeSlug: "gramaj", value: "250 gr" }] }] },
  { name: "Pastă Solubilă Prună", slug: "pasta-solubila-pruna", categorySlug: "pasta-solubila", description: "Pastă solubilă Prună 1.3 kg.", basePrice: 0, weight: "1.3 kg", imageUrl: "/hero1.webp", variants: [{ price: 0, stock: 10, options: [{ typeSlug: "gramaj", value: "1.3 kg" }] }] },
  { name: "Pastă Solubilă Căpșună", slug: "pasta-solubila-capsuna", categorySlug: "pasta-solubila", description: "Pastă solubilă Căpșună 1.3 kg.", basePrice: 0, weight: "1.3 kg", imageUrl: "/hero2.webp", variants: [{ price: 0, stock: 10, options: [{ typeSlug: "gramaj", value: "1.3 kg" }] }] },
  { name: "Pastă Solubilă Krill", slug: "pasta-solubila-krill", categorySlug: "pasta-solubila", description: "Pastă solubilă Krill 1.3 kg.", basePrice: 0, weight: "1.3 kg", imageUrl: "/hero3.webp", variants: [{ price: 0, stock: 10, options: [{ typeSlug: "gramaj", value: "1.3 kg" }] }] },
  { name: "Pastă Solubilă Miere & Usturoi", slug: "pasta-solubila-miere-usturoi", categorySlug: "pasta-solubila", description: "Pastă solubilă Miere & Usturoi 1.3 kg.", basePrice: 0, weight: "1.3 kg", imageUrl: "/hero1.webp", variants: [{ price: 0, stock: 10, options: [{ typeSlug: "gramaj", value: "1.3 kg" }] }] },
];

// Melasă — subcategorie a Aditivi Lichizi
const MELASA_AROME = ["Căpșună", "Trandafir", "Prună", "Usturoi", "Natural"];
const melasaProduse: ProductSeed[] = MELASA_AROME.map((aroma, i) => ({
  name: `Melasă ${aroma}`,
  slug: `melasa-${toSlug(aroma)}`,
  categorySlug: "melasa",
  description: `Melasă lichidă ${aroma}.`,
  basePrice: 0,
  imageUrl: `/hero${(i % 3) + 1}.png`,
  variants: [
    { price: 0, stock: 15, options: [{ typeSlug: "volum", value: "250 ml" }] },
    { price: 0, stock: 15, options: [{ typeSlug: "volum", value: "500 ml" }] },
  ],
}));

// CSL
const cslProduse: ProductSeed[] = [
  {
    name: "CSL",
    slug: "csl",
    categorySlug: "csl",
    description: "Corn Steep Liquor — atractant proteic puternic.",
    basePrice: 0,
    imageUrl: "/hero1.webp",
    variants: [
      { price: 0, stock: 20, options: [{ typeSlug: "volum", value: "250 ml" }] },
      { price: 0, stock: 20, options: [{ typeSlug: "volum", value: "500 ml" }] },
    ],
  },
];

// Sirop de Porumb
const siropPorumbProduse: ProductSeed[] = [
  {
    name: "Sirop de Porumb",
    slug: "sirop-de-porumb",
    categorySlug: "sirop-porumb",
    description: "Sirop de porumb dulce-atrăgător.",
    basePrice: 0,
    imageUrl: "/hero2.webp",
    variants: [
      { price: 0, stock: 20, options: [{ typeSlug: "volum", value: "250 ml" }] },
      { price: 0, stock: 20, options: [{ typeSlug: "volum", value: "500 ml" }] },
    ],
  },
];

// Aditivi Clasici
const ADITIVI_CLASICI_AROME = [
  "Ananas", "Prună", "Green Betain", "Trandafir", "Căpșună",
  "Amur & Novac Flumino", "Mango", "Fructe de Pădure", "Mulberry",
  "Scopex", "Squid & Cranberry Competition", "Squid & Prună & Piper Competition",
  "Monster Crab Competition",
];
const aditiviClasiProduse: ProductSeed[] = ADITIVI_CLASICI_AROME.map((aroma, i) => ({
  name: `Aditiv Lichid ${aroma}`,
  slug: `aditiv-lichid-${toSlug(aroma)}`,
  categorySlug: "aditivi-clasici",
  description: `Aditiv lichid ${aroma}.`,
  basePrice: 0,
  imageUrl: `/hero${(i % 3) + 1}.png`,
  variants: [
    { price: 0, stock: 15, options: [{ typeSlug: "volum", value: "250 ml" }] },
    { price: 0, stock: 15, options: [{ typeSlug: "volum", value: "500 ml" }] },
  ],
}));

// Arome Spray
const AROME_SPRAY_LIST = [
  "Cranberry", "Squid", "Krill", "Scopex", "Porumb", "Scoică", "Frankfurter",
  "Miere", "Căpșună", "Ananas", "Prună", "Arțar", "Tutti Frutti", "Banană",
  "Portocală", "Mango", "Piersică", "Mulberry", "Monster Crab", "Cașcaval",
];
const aromeSpraProduse: ProductSeed[] = AROME_SPRAY_LIST.map((aroma, i) => ({
  name: `Aromă Spray ${aroma}`,
  slug: `aroma-spray-${toSlug(aroma)}`,
  categorySlug: "arome-spray",
  description: `Aromă lichidă concentrată spray ${aroma} — 30 ml.`,
  basePrice: 0,
  weight: "30 ml",
  imageUrl: `/hero${(i % 3) + 1}.png`,
  variants: [{ price: 0, stock: 20, options: [{ typeSlug: "volum", value: "30 ml" }] }],
}));

// ─── all products combined ────────────────────────────────────────────────────

const PRODUCTS: ProductSeed[] = [
  ...popUpProducts,
  ...wafterProducts,
  ...boiliesCarligProducts,
  ...canepaProducts,
  ...mixPvaProducts,
  ...tigernutsUscateProducts,
  ...aluneCarligProducts,
  ...derivateAluneProducts,
  ...boiliesNaditSolubilProducts,
  ...boiliesNaditSemiSolubilProducts,
  ...boiliesNaditTareProducts,
  ...boiliesNaditTareMelciProducts,
  ...peleteMethodFeederProducts,
  ...peleteCrapAmurProducts,
  ...pastaSolubilaProduse,
  ...melasaProduse,
  ...cslProduse,
  ...siropPorumbProduse,
  ...aditiviClasiProduse,
  ...aromeSpraProduse,
];

// ─── cleanup ─────────────────────────────────────────────────────────────────

async function cleanupOldData() {
  const currentSlugs = PRODUCTS.map((p) => p.slug);

  // Delete products not in current seed (cascades to productVariants → productVariantOptions, productImages)
  const deleted = await db
    .delete(products)
    .where(notInArray(products.slug, currentSlugs))
    .returning({ slug: products.slug });
  if (deleted.length > 0) {
    console.log(`  Deleted ${deleted.length} stale products:`, deleted.map((r) => r.slug).join(", "));
  }

  // Delete the old 'aroma' option type (cascades to optionValues → productVariantOptions, categoryOptionTypes)
  const deletedTypes = await db
    .delete(variantOptionTypes)
    .where(eq(variantOptionTypes.slug, "aroma"))
    .returning({ slug: variantOptionTypes.slug });
  if (deletedTypes.length > 0) {
    console.log("  Deleted option type: aroma (and its values)");
  }

  // Delete stale 'tip' values that are no longer used in the new seed
  const staleValues = ["Rotund", "Dumbells", "Solubil", "Semi-solubil", "Tare Melci"];
  const tipType = await db
    .select({ id: variantOptionTypes.id })
    .from(variantOptionTypes)
    .where(eq(variantOptionTypes.slug, "tip"))
    .limit(1);
  if (tipType[0]) {
    const deletedVals = await db
      .delete(variantOptionValues)
      .where(
        and(
          eq(variantOptionValues.optionTypeId, tipType[0].id),
          inArray(variantOptionValues.value, staleValues),
        ),
      )
      .returning({ value: variantOptionValues.value });
    if (deletedVals.length > 0) {
      console.log(`  Deleted stale tip values: ${deletedVals.map((r) => r.value).join(", ")}`);
    }
  }
}

// ─── seed functions ──────────────────────────────────────────────────────────

async function upsertOptionTypes() {
  const typeSlugToId: Record<string, number> = {};
  const valueKeyToId: Record<string, number> = {};

  for (const t of OPTION_TYPES) {
    const existing = await db
      .select()
      .from(variantOptionTypes)
      .where(eq(variantOptionTypes.slug, t.slug))
      .limit(1);
    const typeId = existing[0]
      ? existing[0].id
      : (
          await db
            .insert(variantOptionTypes)
            .values({ name: t.name, slug: t.slug })
            .returning()
        )[0].id;
    typeSlugToId[t.slug] = typeId;

    let order = 0;
    for (const v of t.values) {
      const existingVals = await db
        .select()
        .from(variantOptionValues)
        .where(eq(variantOptionValues.optionTypeId, typeId));
      const match = existingVals.find((row) => row.value === v);
      const key = `${t.slug}::${v}`;
      if (match) {
        valueKeyToId[key] = match.id;
      } else {
        const [ins] = await db
          .insert(variantOptionValues)
          .values({ optionTypeId: typeId, value: v, sortOrder: order })
          .returning();
        valueKeyToId[key] = ins.id;
      }
      order += 1;
    }
  }
  return { typeSlugToId, valueKeyToId };
}

async function upsertCategories(typeSlugToId: Record<string, number>) {
  const catSlugToId: Record<string, number> = {};

  // Helper to upsert a single category
  async function upsertOne(c: CategorySeed, parentId?: number) {
    const existing = await db
      .select()
      .from(categories)
      .where(eq(categories.slug, c.slug))
      .limit(1);
    let id: number;
    if (existing[0]) {
      id = existing[0].id;
      await db
        .update(categories)
        .set({
          name: c.name,
          description: c.description,
          sortOrder: c.sortOrder,
          parentId: parentId ?? null,
          isVisible: true,
          updatedAt: new Date(),
        })
        .where(eq(categories.id, id));
    } else {
      const [ins] = await db
        .insert(categories)
        .values({
          name: c.name,
          slug: c.slug,
          description: c.description,
          sortOrder: c.sortOrder,
          parentId: parentId ?? null,
          isVisible: true,
        })
        .returning({ id: categories.id });
      if (!ins) throw new Error(`Failed to insert category ${c.slug}`);
      id = ins.id;
    }
    catSlugToId[c.slug] = id;

    let order = 0;
    for (const typeSlug of c.optionTypeSlugs) {
      const typeId = typeSlugToId[typeSlug];
      if (!typeId) continue;
      await db
        .insert(categoryOptionTypes)
        .values({ categoryId: id, optionTypeId: typeId, sortOrder: order })
        .onConflictDoNothing();
      order += 1;
    }
  }

  // Pass 1: top-level categories (no parentSlug)
  for (const c of CATEGORIES.filter((c) => !c.parentSlug)) {
    await upsertOne(c);
  }

  // Pass 2: subcategories
  for (const c of CATEGORIES.filter((c) => c.parentSlug)) {
    const parentId = catSlugToId[c.parentSlug!];
    await upsertOne(c, parentId);
  }

  // Hide old categories that are replaced by the new structure
  if (OLD_CATEGORY_SLUGS.length > 0) {
    await db
      .update(categories)
      .set({ isVisible: false })
      .where(inArray(categories.slug, OLD_CATEGORY_SLUGS));
  }

  return catSlugToId;
}

async function upsertProducts(
  catSlugToId: Record<string, number>,
  typeSlugToId: Record<string, number>,
  valueKeyToId: Record<string, number>,
) {
  for (const p of PRODUCTS) {
    const categoryId = catSlugToId[p.categorySlug];
    if (!categoryId) {
      console.warn(`Skipping product ${p.slug}: category ${p.categorySlug} not found`);
      continue;
    }

    const existing = await db
      .select()
      .from(products)
      .where(eq(products.slug, p.slug))
      .limit(1);
    let productId: string;
    if (existing[0]) {
      productId = existing[0].id;
      await db
        .update(products)
        .set({
          name: p.name,
          description: p.description,
          categoryId,
          basePrice: p.basePrice.toString(),
          compareAtPrice: p.compareAtPrice?.toString() ?? null,
          isActive: true,
          isFeatured: p.isFeatured ?? false,
          isNew: p.isNew ?? false,
          isPromotion: p.isPromotion ?? false,
          promotionLabel: p.promotionLabel ?? null,
          weight: p.weight ?? null,
          updatedAt: new Date(),
        })
        .where(eq(products.id, productId));
    } else {
      const [ins] = await db
        .insert(products)
        .values({
          name: p.name,
          slug: p.slug,
          description: p.description,
          categoryId,
          basePrice: p.basePrice.toString(),
          compareAtPrice: p.compareAtPrice?.toString() ?? null,
          isActive: true,
          isFeatured: p.isFeatured ?? false,
          isNew: p.isNew ?? false,
          isPromotion: p.isPromotion ?? false,
          promotionLabel: p.promotionLabel ?? null,
          weight: p.weight ?? null,
        })
        .returning({ id: products.id });
      if (!ins) throw new Error(`Failed to insert product ${p.slug}`);
      productId = ins.id;
    }

    await db.delete(productImages).where(eq(productImages.productId, productId));
    await db.insert(productImages).values({
      productId,
      url: p.imageUrl,
      publicId: `local:${p.slug}`,
      altText: p.name,
      isPrimary: true,
      sortOrder: 0,
    });

    await db.delete(productVariants).where(eq(productVariants.productId, productId));

    let variantOrder = 0;
    for (const v of p.variants) {
      const [variant] = await db
        .insert(productVariants)
        .values({
          productId,
          price: v.price.toString(),
          stock: v.stock ?? 10,
          isActive: true,
          sortOrder: variantOrder,
        })
        .returning();

      for (const opt of v.options) {
        const optionTypeId = typeSlugToId[opt.typeSlug];
        const optionValueId = valueKeyToId[`${opt.typeSlug}::${opt.value}`];
        if (!optionTypeId || !optionValueId) {
          console.warn(`Missing option mapping for ${p.slug}: ${opt.typeSlug}=${opt.value}`);
          continue;
        }
        await db.insert(productVariantOptions).values({
          variantId: variant.id,
          optionTypeId,
          optionValueId,
        });
      }
      variantOrder += 1;
    }
  }
}

// ─── blog ─────────────────────────────────────────────────────────────────────

type BlogPostSeed = {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImageUrl: string;
  publishedDaysAgo: number;
  tagSlugs: string[];
};

const BLOG_TAGS: { name: string; slug: string }[] = [
  { name: "Competiții", slug: "competitii" },
  { name: "Capturi", slug: "capturi" },
  { name: "Ghiduri", slug: "ghiduri" },
  { name: "Nadă", slug: "nada" },
  { name: "Echipament", slug: "echipament" },
  { name: "Noutăți", slug: "noutati" },
];

const BLOG_POSTS: BlogPostSeed[] = [
  {
    title: "Locul 1 la Cupa Dunării 2026 — relatarea completă",
    slug: "locul-1-cupa-dunarii-2026",
    excerpt:
      "Trei zile, 48 de ore de pescuit non-stop, 14 echipe la start. Cum am reușit să urcăm pe prima treaptă folosind doar nadă Poseidon Baits.",
    content: `La începutul lui aprilie am participat la Cupa Dunării 2026, una dintre cele mai dure competiții de pescuit la crap din regiune. 14 echipe, 48 de ore de pescuit continuu, standuri alese prin tragere la sorți.

Strategia noastră a pornit de la nada. Am folosit boilies de 20 mm pe aroma Squid & Prună pentru momire și pop-up-uri de 12 mm pe Duchesse ca "hook bait" — un mix care ne-a dat cele mai bune rezultate la antrenamentele dinaintea competiției.

Primele 12 ore au fost slabe. Peștii erau activi dar evitau zona noastră. Am schimbat complet abordarea: am mutat momirea la 80 de metri spre marginea gropii, am redus cantitatea de boilies și am adăugat câteva kilograme de pelete 6 mm.

Schimbarea a funcționat. În următoarele 18 ore am prins 11 crapi, cel mai mare de 14.8 kg. Echipa clasată pe locul 2 a încheiat cu 7 pești și diferență de aproape 20 kg la greutate totală.`,
    coverImageUrl: "/backgroundcategorii.webp",
    publishedDaysAgo: 2,
    tagSlugs: ["competitii", "capturi"],
  },
  {
    title: "Cum alegi pop-up-ul potrivit pentru fiecare anotimp",
    slug: "cum-alegi-pop-up-potrivit",
    excerpt:
      "Diametrul, aroma și flotabilitatea contează mai mult decât crezi. Un ghid practic pentru a reduce timpul până la prima mușcătură.",
    content: `Pop-up-urile nu sunt toate la fel. Diferența dintre o zi reușită și una pierdută poate sta într-un singur milimetru de diametru sau într-o aromă aleasă greșit.

**Primăvara** — apa este rece, crapul e precaut. Mergi pe pop-up-uri de 10 mm cu arome dulci-fructate: Mulberry, Duchesse, Căpșună. Flotabilitate medie, montate pe cârlig lung.

**Vara** — apa e caldă, metabolismul peștelui e la maxim. Pop-up-uri de 12 mm cu arome puternice: Squid & Cranberry, Monster Crab, Krill.

**Toamna** — trecerea. Aici experimentează: 10 mm dimineața, 12 mm după-amiaza.

**Iarna** — pop-up-uri mici, de 8 mm, pe arome discrete (Natural, Porumb). Flotabilitate redusă, fir subțire, răbdare multă.`,
    coverImageUrl: "/backgroundcategorii.webp",
    publishedDaysAgo: 8,
    tagSlugs: ["ghiduri", "nada"],
  },
  {
    title: "Captură de vis: crap de 18.2 kg pe boilies Squid & Prună",
    slug: "captura-18kg-squid-pruna",
    excerpt:
      "Andrei din Chișinău ne-a trimis imaginile. Boilies de 24 mm, 6 ore de luptă și un pește care va rămâne în memoria tuturor.",
    content: `Am primit zilele trecute un email de la Andrei, un client fidel din Chișinău. Fotografia atașată ne-a lăsat fără cuvinte: un crap de 18.2 kg, prins pe lacul Cotu Morii, cu boilies pentru nădit Squid & Prună de 24 mm.

"Am folosit nada voastră timp de 3 zile, câte 2 kg pe zi," ne scrie Andrei. "Am crezut că exagerez cu cantitatea, dar în a treia seară am avut prima mușcătură serioasă. Lupta a durat aproape 6 ore."

Combo-ul folosit de Andrei:
- Boilies Squid & Prună 24 mm pentru nădă
- Boilies tare Squid & Prună 20 mm pentru cârlig
- Pop-up 12 mm Squid & Cranberry ca "wafter" deasupra cârligului

Andrei, felicitări pentru captură și mulțumim pentru încredere!`,
    coverImageUrl: "/backgroundcategorii.webp",
    publishedDaysAgo: 15,
    tagSlugs: ["capturi"],
  },
  {
    title: "Poseidon Baits Cup 2026 — înscrieri deschise",
    slug: "poseidon-baits-cup-2026",
    excerpt: "5-7 iunie, lacul Costești-Stânca. 20 de standuri, premii în bani și produse.",
    content: `Anul acesta organizăm prima ediție a competiției Poseidon Baits Cup, pe lacul Costești-Stânca.

**Detalii:**
- **Când:** 5-7 iunie 2026
- **Unde:** lacul Costești-Stânca
- **Standuri:** 20 (40 concurenți)
- **Taxă:** 600 lei / echipă

**Premii:**
- Locul 1: 15.000 lei + produse Poseidon Baits
- Locul 2: 8.000 lei + produse
- Locul 3: 4.000 lei + produse

**Înscrieri:** trimite un email la cup@poseidonbaits.md.`,
    coverImageUrl: "/backgroundcategorii.webp",
    publishedDaysAgo: 45,
    tagSlugs: ["competitii", "noutati"],
  },
];

async function upsertBlog() {
  const tagSlugToId: Record<string, number> = {};
  for (const t of BLOG_TAGS) {
    const existing = await db
      .select({ id: blogTags.id })
      .from(blogTags)
      .where(eq(blogTags.slug, t.slug))
      .limit(1);
    if (existing[0]) {
      tagSlugToId[t.slug] = existing[0].id;
    } else {
      const [row] = await db
        .insert(blogTags)
        .values({ name: t.name, slug: t.slug })
        .returning({ id: blogTags.id });
      if (row) tagSlugToId[t.slug] = row.id;
    }
  }

  for (const post of BLOG_POSTS) {
    const publishedAt = new Date(Date.now() - post.publishedDaysAgo * 24 * 60 * 60 * 1000);
    const existing = await db
      .select({ id: blogPosts.id })
      .from(blogPosts)
      .where(eq(blogPosts.slug, post.slug))
      .limit(1);

    let postId: string;
    if (existing[0]) {
      postId = existing[0].id;
      await db
        .update(blogPosts)
        .set({ title: post.title, excerpt: post.excerpt, content: post.content, coverImageUrl: post.coverImageUrl, status: "published", publishedAt, updatedAt: new Date() })
        .where(eq(blogPosts.id, postId));
      await db.delete(blogPostTags).where(eq(blogPostTags.postId, postId));
    } else {
      const [row] = await db
        .insert(blogPosts)
        .values({ title: post.title, slug: post.slug, excerpt: post.excerpt, content: post.content, coverImageUrl: post.coverImageUrl, status: "published", publishedAt })
        .returning({ id: blogPosts.id });
      if (!row) continue;
      postId = row.id;
    }

    for (const ts of post.tagSlugs) {
      const tagId = tagSlugToId[ts];
      if (!tagId) continue;
      await db.insert(blogPostTags).values({ postId, tagId });
    }
  }
}

// ─── catches gallery ─────────────────────────────────────────────────────────

type CatchSeed = {
  slug: string;
  imageUrl: string;
  fishType: string;
  weight: string;
  caughtBy: string;
  location: string;
  caughtAt: string;
  description: string;
  isFeatured: boolean;
  sortOrder: number;
};

const CATCHES: CatchSeed[] = [
  {
    slug: "ion-v-crap-comun-12-4",
    imageUrl: "/hero1.webp",
    fishType: "Crap comun",
    weight: "12.4 kg",
    caughtBy: "Ion V.",
    location: "Lacul Costești-Stânca",
    caughtAt: "2026-03-18",
    description: "Prins pe boilies Squid & Prună 20 mm, după două zile de nădire.",
    isFeatured: true,
    sortOrder: 10,
  },
  {
    slug: "andrei-m-amur-9-8",
    imageUrl: "/hero3.webp",
    fishType: "Amur",
    weight: "9.8 kg",
    caughtBy: "Andrei M.",
    location: "Lacul Ghidighici",
    caughtAt: "2026-03-05",
    description: "Captură pe pop-up Duchesse 12 mm, montaj chod rig.",
    isFeatured: true,
    sortOrder: 20,
  },
  {
    slug: "dumitru-p-novac-7-1",
    imageUrl: "/hero2.webp",
    fishType: "Novac",
    weight: "7.1 kg",
    caughtBy: "Dumitru P.",
    location: "Lacul Cotu Morii",
    caughtAt: "2026-02-22",
    description: "Prins pe wafters Mulberry 10 mm dumbells.",
    isFeatured: true,
    sortOrder: 30,
  },
  {
    slug: "andrei-c-crap-18-2",
    imageUrl: "/hero1.webp",
    fishType: "Crap comun",
    weight: "18.2 kg",
    caughtBy: "Andrei C.",
    location: "Lacul Cotu Morii",
    caughtAt: "2026-04-10",
    description:
      "Crap record prins după 6 ore de luptă pe boilies Squid & Prună 24 mm.",
    isFeatured: false,
    sortOrder: 40,
  },
  {
    slug: "vasile-r-crap-oglinda-15-5",
    imageUrl: "/hero2.webp",
    fishType: "Crap oglindă",
    weight: "15.5 kg",
    caughtBy: "Vasile R.",
    location: "Lacul Taraclia",
    caughtAt: "2026-04-02",
    description: "Pop-up Monster Crab 12 mm, montaj chod pe strat de pietre.",
    isFeatured: false,
    sortOrder: 50,
  },
];

async function upsertCatches() {
  for (const c of CATCHES) {
    const publicId = `seed:catch:${c.slug}`;
    const existing = await db
      .select({ id: catchesGallery.id })
      .from(catchesGallery)
      .where(eq(catchesGallery.imagePublicId, publicId))
      .limit(1);

    if (existing[0]) {
      await db
        .update(catchesGallery)
        .set({
          imageUrl: c.imageUrl,
          fishType: c.fishType,
          weight: c.weight,
          caughtBy: c.caughtBy,
          location: c.location,
          caughtAt: c.caughtAt,
          description: c.description,
          isFeatured: c.isFeatured,
          sortOrder: c.sortOrder,
          updatedAt: new Date(),
        })
        .where(eq(catchesGallery.id, existing[0].id));
    } else {
      await db.insert(catchesGallery).values({
        imageUrl: c.imageUrl,
        imagePublicId: publicId,
        fishType: c.fishType,
        weight: c.weight,
        caughtBy: c.caughtBy,
        location: c.location,
        caughtAt: c.caughtAt,
        description: c.description,
        isFeatured: c.isFeatured,
        sortOrder: c.sortOrder,
      });
    }
  }
}

// ─── main ─────────────────────────────────────────────────────────────────────

async function main() {
  confirmTarget();
  console.log("→ Cleaning up stale products & option types...");
  await cleanupOldData();

  console.log("→ Seeding variant option types & values...");
  const { typeSlugToId, valueKeyToId } = await upsertOptionTypes();
  console.log(`  ${Object.keys(typeSlugToId).length} types, ${Object.keys(valueKeyToId).length} values`);

  console.log("→ Seeding categories & subcategories...");
  const catSlugToId = await upsertCategories(typeSlugToId);
  console.log(`  ${Object.keys(catSlugToId).length} categories`);

  console.log(`→ Seeding ${PRODUCTS.length} products...`);
  await upsertProducts(catSlugToId, typeSlugToId, valueKeyToId);

  console.log("→ Seeding blog posts & tags...");
  await upsertBlog();
  console.log(`  ${BLOG_POSTS.length} posts, ${BLOG_TAGS.length} tags`);

  console.log(`→ Seeding ${CATCHES.length} catches for gallery...`);
  await upsertCatches();

  console.log("✅ Seed complete");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
