import "dotenv/config";
import { eq } from "drizzle-orm";
import { db } from "./index";
import {
  categories,
  categoryOptionTypes,
  productImages,
  productVariantOptions,
  productVariants,
  products,
  variantOptionTypes,
  variantOptionValues,
} from "./schema";

type OptionTypeSeed = { name: string; slug: string; values: string[] };

type CategorySeed = {
  name: string;
  slug: string;
  description: string;
  sortOrder: number;
  optionTypeSlugs: string[];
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
  variants: Array<{
    price: number;
    stock?: number;
    options: Array<{ typeSlug: string; value: string }>;
  }>;
};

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
      "Solubil",
      "Semi-solubil",
      "Tare Melci",
      "Rotund",
      "Dumbells",
    ],
  },
  {
    name: "Gramaj",
    slug: "gramaj",
    values: ["0.8 kg", "1 kg", "1.3 kg", "3 kg", "20 kg"],
  },
  { name: "Volum", slug: "volum", values: ["30 ml", "250 ml", "500 ml"] },
  {
    name: "Aromă",
    slug: "aroma",
    values: [
      "Duchesse",
      "Mulberry",
      "Mango",
      "Tutti Frutti",
      "Ananas & Banana",
      "Squid & Cranberry",
      "Squid & Prună",
      "Monster Crab",
      "Krill",
      "Usturoi",
      "Piersic & Piper Negru",
      "Porumb",
      "Trandafir",
      "Căpșună",
      "Scopex",
      "Natural",
      "Ananas",
      "Prună",
    ],
  },
];

const CATEGORIES: CategorySeed[] = [
  {
    name: "Pop-ups",
    slug: "pop-ups",
    description: "Nadă flotantă pentru prezentări perfecte, testată în competiții.",
    sortOrder: 10,
    optionTypeSlugs: ["diametru", "tip", "aroma"],
  },
  {
    name: "Wafters",
    slug: "wafters",
    description: "Nadă neutru-echilibrată, ideală pentru montaje pop-up sensibile.",
    sortOrder: 20,
    optionTypeSlugs: ["diametru", "aroma"],
  },
  {
    name: "Boilies",
    slug: "boilies",
    description: "Boilies de cârlig și pentru nădit, în game solubile și tari.",
    sortOrder: 30,
    optionTypeSlugs: ["diametru", "tip", "gramaj", "aroma"],
  },
  {
    name: "Groundbait",
    slug: "groundbait",
    description: "Pastă solubilă și mixuri pentru nădire rapidă.",
    sortOrder: 40,
    optionTypeSlugs: ["gramaj", "aroma"],
  },
  {
    name: "MIX p-u PVA",
    slug: "mix-pva",
    description: "Mixuri uscate pentru săculeți PVA, perfect calibrate.",
    sortOrder: 50,
    optionTypeSlugs: ["gramaj", "aroma"],
  },
  {
    name: "Pelete",
    slug: "pelete",
    description: "Pelete aromate pentru nădire și PVA.",
    sortOrder: 60,
    optionTypeSlugs: ["diametru", "gramaj", "aroma"],
  },
  {
    name: "Semințe",
    slug: "seminte",
    description: "Alune tigrate, cânepă și semințe preparate pentru carp.",
    sortOrder: 70,
    optionTypeSlugs: ["tip", "gramaj", "aroma"],
  },
  {
    name: "Feeder",
    slug: "feeder",
    description: "Nadă pentru pescuitul la feeder.",
    sortOrder: 80,
    optionTypeSlugs: ["gramaj", "aroma"],
  },
  {
    name: "Pasta",
    slug: "pasta-solubila",
    description: "Pastă solubilă pentru îmbrăcarea momelilor.",
    sortOrder: 90,
    optionTypeSlugs: ["gramaj", "aroma"],
  },
  {
    name: "Aditivi",
    slug: "aditivi",
    description: "Melasă, sirop de porumb, arome spray și aditivi lichizi.",
    sortOrder: 100,
    optionTypeSlugs: ["volum", "aroma"],
  },
];

const PRODUCTS: ProductSeed[] = [
  {
    name: "Pop-up Duchesse",
    slug: "pop-up-duchesse",
    categorySlug: "pop-ups",
    description: "Pop-up floral-dulce, arome intense de Duchesse.",
    basePrice: 49,
    isFeatured: true,
    isNew: true,
    weight: "22 gr",
    imageUrl: "/hero2.png",
    variants: [
      {
        price: 49,
        stock: 20,
        options: [
          { typeSlug: "diametru", value: "10 mm" },
          { typeSlug: "tip", value: "Rotund" },
          { typeSlug: "aroma", value: "Duchesse" },
        ],
      },
      {
        price: 49,
        stock: 15,
        options: [
          { typeSlug: "diametru", value: "12 mm" },
          { typeSlug: "tip", value: "Rotund" },
          { typeSlug: "aroma", value: "Duchesse" },
        ],
      },
    ],
  },
  {
    name: "Pop-up Ananas & Banana",
    slug: "pop-up-ananas-banana",
    categorySlug: "pop-ups",
    description: "Combinație tropicală cu note dulci-acrișoare.",
    basePrice: 49,
    isFeatured: true,
    weight: "22 gr",
    imageUrl: "/hero3.png",
    variants: [
      {
        price: 49,
        options: [
          { typeSlug: "diametru", value: "8 mm" },
          { typeSlug: "tip", value: "Rotund" },
          { typeSlug: "aroma", value: "Ananas & Banana" },
        ],
      },
      {
        price: 49,
        options: [
          { typeSlug: "diametru", value: "12 mm" },
          { typeSlug: "tip", value: "Rotund" },
          { typeSlug: "aroma", value: "Ananas & Banana" },
        ],
      },
    ],
  },
  {
    name: "Pop-up Mulberry",
    slug: "pop-up-mulberry",
    categorySlug: "pop-ups",
    description: "Aromă de dud copt, foarte apreciată vara.",
    basePrice: 45,
    compareAtPrice: 55,
    isPromotion: true,
    promotionLabel: "-18%",
    weight: "22 gr",
    imageUrl: "/hero1.png",
    variants: [
      {
        price: 45,
        options: [
          { typeSlug: "diametru", value: "10 mm" },
          { typeSlug: "tip", value: "Rotund" },
          { typeSlug: "aroma", value: "Mulberry" },
        ],
      },
    ],
  },
  {
    name: "Wafters Mulberry",
    slug: "wafters-mulberry",
    categorySlug: "wafters",
    description: "Wafters cu plutire neutră pentru prezentări discrete.",
    basePrice: 45,
    isFeatured: true,
    weight: "45 gr",
    imageUrl: "/backgroundcategorii.png",
    variants: [
      {
        price: 45,
        options: [
          { typeSlug: "diametru", value: "10 mm dumbells" },
          { typeSlug: "aroma", value: "Mulberry" },
        ],
      },
    ],
  },
  {
    name: "Wafters Squid & Cranberry",
    slug: "wafters-squid-cranberry",
    categorySlug: "wafters",
    description: "Profil fishmeal intens cu note fructate.",
    basePrice: 45,
    isNew: true,
    weight: "45 gr",
    imageUrl: "/hero2.png",
    variants: [
      {
        price: 45,
        options: [
          { typeSlug: "diametru", value: "8 mm dumbells" },
          { typeSlug: "aroma", value: "Squid & Cranberry" },
        ],
      },
    ],
  },
  {
    name: "Boilies Competition Squid & Prună",
    slug: "boilies-competition-squid-pruna",
    categorySlug: "boilies",
    description: "Boilies de cârlig de competiție, premiate pe parcursul sezonului.",
    basePrice: 50,
    isFeatured: true,
    weight: "250 gr",
    imageUrl: "/hero1.png",
    variants: [
      {
        price: 50,
        options: [
          { typeSlug: "diametru", value: "20 mm" },
          { typeSlug: "tip", value: "TARE" },
          { typeSlug: "aroma", value: "Squid & Prună" },
        ],
      },
      {
        price: 52,
        options: [
          { typeSlug: "diametru", value: "20 mm" },
          { typeSlug: "tip", value: "HALF-HALF" },
          { typeSlug: "aroma", value: "Squid & Prună" },
        ],
      },
      {
        price: 50,
        options: [
          { typeSlug: "diametru", value: "16 mm" },
          { typeSlug: "tip", value: "SOLUBILE" },
          { typeSlug: "aroma", value: "Squid & Prună" },
        ],
      },
    ],
  },
  {
    name: "Boilies Nădit Scopex",
    slug: "boilies-nadit-scopex",
    categorySlug: "boilies",
    description: "Boilies pentru nădire în cantități mari, aromă clasică Scopex.",
    basePrice: 90,
    weight: "3 kg",
    imageUrl: "/hero3.png",
    variants: [
      {
        price: 90,
        options: [
          { typeSlug: "diametru", value: "20 mm" },
          { typeSlug: "tip", value: "Tare Melci" },
          { typeSlug: "gramaj", value: "3 kg" },
          { typeSlug: "aroma", value: "Scopex" },
        ],
      },
      {
        price: 30,
        options: [
          { typeSlug: "diametru", value: "20 mm" },
          { typeSlug: "tip", value: "Solubil" },
          { typeSlug: "gramaj", value: "0.8 kg" },
          { typeSlug: "aroma", value: "Scopex" },
        ],
      },
    ],
  },
  {
    name: "Groundbait Fishmeal & Squid",
    slug: "groundbait-fishmeal-squid",
    categorySlug: "groundbait",
    description: "Mix de nădă fishmeal pentru carp mari.",
    basePrice: 44,
    compareAtPrice: 55,
    isPromotion: true,
    promotionLabel: "-20%",
    weight: "1 kg",
    imageUrl: "/hero3.png",
    variants: [
      {
        price: 44,
        options: [
          { typeSlug: "gramaj", value: "1 kg" },
          { typeSlug: "aroma", value: "Squid & Cranberry" },
        ],
      },
    ],
  },
  {
    name: "MIX PVA Monster Crab",
    slug: "mix-pva-monster-crab",
    categorySlug: "mix-pva",
    description: "Mix uscat special pentru săculeți PVA.",
    basePrice: 28,
    weight: "0.8 kg",
    imageUrl: "/hero1.png",
    variants: [
      {
        price: 28,
        options: [
          { typeSlug: "gramaj", value: "0.8 kg" },
          { typeSlug: "aroma", value: "Monster Crab" },
        ],
      },
      {
        price: 40,
        options: [
          { typeSlug: "gramaj", value: "1.3 kg" },
          { typeSlug: "aroma", value: "Monster Crab" },
        ],
      },
    ],
  },
  {
    name: "Pelete Halibut Krill",
    slug: "pelete-halibut-krill",
    categorySlug: "pelete",
    description: "Pelete Halibut bogate în krill, perfect pentru momit.",
    basePrice: 35,
    weight: "1 kg",
    imageUrl: "/hero2.png",
    variants: [
      {
        price: 35,
        options: [
          { typeSlug: "diametru", value: "8 mm" },
          { typeSlug: "gramaj", value: "1 kg" },
          { typeSlug: "aroma", value: "Krill" },
        ],
      },
      {
        price: 30,
        options: [
          { typeSlug: "diametru", value: "8 mm" },
          { typeSlug: "gramaj", value: "0.8 kg" },
          { typeSlug: "aroma", value: "Krill" },
        ],
      },
    ],
  },
  {
    name: "Tigernuts Large",
    slug: "tigernuts-large",
    categorySlug: "seminte",
    description: "Alune tigrate mari, selecționate, gata de folosire.",
    basePrice: 65,
    isFeatured: true,
    weight: "1 kg",
    imageUrl: "/hero3.png",
    variants: [
      {
        price: 65,
        options: [
          { typeSlug: "tip", value: "TARE" },
          { typeSlug: "gramaj", value: "1 kg" },
          { typeSlug: "aroma", value: "Natural" },
        ],
      },
      {
        price: 900,
        options: [
          { typeSlug: "tip", value: "TARE" },
          { typeSlug: "gramaj", value: "20 kg" },
          { typeSlug: "aroma", value: "Natural" },
        ],
      },
    ],
  },
  {
    name: "Alune pentru cârlig Ananas",
    slug: "alune-carlig-ananas",
    categorySlug: "seminte",
    description: "Alune tigrate aromatizate, preparate pentru cârlig.",
    basePrice: 25,
    weight: "200 gr",
    imageUrl: "/hero2.png",
    variants: [
      {
        price: 25,
        options: [
          { typeSlug: "tip", value: "Dumbells" },
          { typeSlug: "aroma", value: "Ananas" },
        ],
      },
      {
        price: 25,
        options: [
          { typeSlug: "tip", value: "Dumbells" },
          { typeSlug: "aroma", value: "Prună" },
        ],
      },
    ],
  },
  {
    name: "Feeder Mix Porumb",
    slug: "feeder-mix-porumb",
    categorySlug: "feeder",
    description: "Nadă specială pentru feeder.",
    basePrice: 40,
    weight: "1 kg",
    imageUrl: "/hero1.png",
    variants: [
      {
        price: 40,
        options: [
          { typeSlug: "gramaj", value: "1 kg" },
          { typeSlug: "aroma", value: "Porumb" },
        ],
      },
    ],
  },
  {
    name: "Pastă solubilă Căpșună",
    slug: "pasta-solubila-capsuna",
    categorySlug: "pasta-solubila",
    description: "Pastă solubilă pentru îmbrăcarea momelilor.",
    basePrice: 30,
    weight: "0.8 kg",
    imageUrl: "/hero2.png",
    variants: [
      {
        price: 30,
        options: [
          { typeSlug: "gramaj", value: "0.8 kg" },
          { typeSlug: "aroma", value: "Căpșună" },
        ],
      },
    ],
  },
  {
    name: "Aromă spray Tutti Frutti",
    slug: "aroma-spray-tutti-frutti",
    categorySlug: "aditivi",
    description: "Aromă concentrată spray 30 ml pentru boost rapid.",
    basePrice: 45,
    weight: "30 ml",
    imageUrl: "/hero3.png",
    variants: [
      {
        price: 45,
        options: [
          { typeSlug: "volum", value: "30 ml" },
          { typeSlug: "aroma", value: "Tutti Frutti" },
        ],
      },
    ],
  },
  {
    name: "Melasă lichidă",
    slug: "melasa-lichida",
    categorySlug: "aditivi",
    description: "Melasă pură pentru boost nutritiv.",
    basePrice: 55,
    weight: "500 ml",
    imageUrl: "/hero1.png",
    variants: [
      {
        price: 30,
        options: [
          { typeSlug: "volum", value: "250 ml" },
          { typeSlug: "aroma", value: "Natural" },
        ],
      },
      {
        price: 55,
        options: [
          { typeSlug: "volum", value: "500 ml" },
          { typeSlug: "aroma", value: "Natural" },
        ],
      },
    ],
  },
];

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
      const existingVal = await db
        .select()
        .from(variantOptionValues)
        .where(eq(variantOptionValues.optionTypeId, typeId));
      const match = existingVal.find((row) => row.value === v);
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
  for (const c of CATEGORIES) {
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
          isVisible: true,
          updatedAt: new Date(),
        })
        .where(eq(categories.id, id));
    } else {
      const [inserted] = await db
        .insert(categories)
        .values({
          name: c.name,
          slug: c.slug,
          description: c.description,
          sortOrder: c.sortOrder,
          isVisible: true,
        })
        .returning();
      id = inserted.id;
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
      console.warn(
        `Skipping product ${p.slug}: category ${p.categorySlug} not found`,
      );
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
      const [inserted] = await db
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
        .returning();
      productId = inserted.id;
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

    await db
      .delete(productVariants)
      .where(eq(productVariants.productId, productId));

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
          console.warn(
            `Missing option mapping for ${p.slug}: ${opt.typeSlug}=${opt.value}`,
          );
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

async function main() {
  console.log("→ Seeding variant option types & values...");
  const { typeSlugToId, valueKeyToId } = await upsertOptionTypes();
  console.log(
    `  ${Object.keys(typeSlugToId).length} types, ${Object.keys(valueKeyToId).length} values`,
  );

  console.log("→ Seeding categories & category option types...");
  const catSlugToId = await upsertCategories(typeSlugToId);
  console.log(`  ${Object.keys(catSlugToId).length} categories`);

  console.log("→ Seeding products, variants & images...");
  await upsertProducts(catSlugToId, typeSlugToId, valueKeyToId);
  console.log(`  ${PRODUCTS.length} products`);

  console.log("✅ Seed complete");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
