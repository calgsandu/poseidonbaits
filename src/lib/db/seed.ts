import "dotenv/config";
import { eq } from "drizzle-orm";
import { db } from "./index";
import {
  blogPostTags,
  blogPosts,
  blogTags,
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
      const insertedRows = await db
        .insert(categories)
        .values({
          name: c.name,
          slug: c.slug,
          description: c.description,
          sortOrder: c.sortOrder,
          isVisible: true,
        })
        .returning({ id: categories.id });

      const inserted = insertedRows[0];
      if (!inserted) {
        throw new Error(`Failed to insert category ${c.slug}`);
      }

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
      const insertedRows = await db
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

      const inserted = insertedRows[0];
      if (!inserted) {
        throw new Error(`Failed to insert product ${p.slug}`);
      }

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

Schimbarea a funcționat. În următoarele 18 ore am prins 11 crapi, cel mai mare de 14.8 kg. Echipa clasată pe locul 2 a încheiat cu 7 pești și diferență de aproape 20 kg la greutate totală.

Mulțumiri tuturor care ne-au susținut — și tuturor clienților care folosesc zilnic produsele noastre. Fiecare captură a voastră ne motivează să facem nadă din ce în ce mai bună.`,
    coverImageUrl: "/backgroundcategorii.png",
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

**Vara** — apa e caldă, metabolismul peștelui e la maxim. Pop-up-uri de 12 mm cu arome puternice: Squid & Cranberry, Monster Crab, Krill. Flotabilitate maximă pentru a ieși din covorul de vegetație de pe fund.

**Toamna** — trecerea. Aici experimentează: 10 mm dimineața, 12 mm după-amiaza. Arome intermediare ca Mango sau Ananas & Banana funcționează perfect.

**Iarna** — pop-up-uri mici, de 8 mm, pe arome discrete (Natural, Porumb). Flotabilitate redusă, fir subțire, răbdare multă.

Regulă simplă: cu cât temperatura apei este mai mică, cu atât aroma trebuie să fie mai subtilă și diametrul mai mic. Poseidon Baits îți oferă toată gama — testează și alege pentru apa ta.`,
    coverImageUrl: "/backgroundcategorii.png",
    publishedDaysAgo: 8,
    tagSlugs: ["ghiduri", "nada"],
  },
  {
    title: "Captură de vis: crap de 18.2 kg pe boilies Squid & Prună",
    slug: "captura-18kg-squid-pruna",
    excerpt:
      "Andrei din Chișinău ne-a trimis imaginile. Boilies de 24 mm, 6 ore de luptă și un pește care va rămâne în memoria tuturor.",
    content: `Am primit zilele trecute un email de la Andrei, un client fidel din Chișinău. Fotografia atașată ne-a lăsat fără cuvinte: un crap de 18.2 kg, prins pe lacul Cotu Morii, cu boilies pentru nădit Squid & Prună de 24 mm.

"Am folosit nada voastră timp de 3 zile, câte 2 kg pe zi," ne scrie Andrei. "Am crezut că exagerez cu cantitatea, dar în a treia seară am avut prima mușcătură serioasă. Lupta a durat aproape 6 ore — la un moment dat am crezut că s-a rupt firul și peștele a plecat."

Combo-ul folosit de Andrei:
- Boilies Squid & Prună 24 mm pentru nădă
- Boilies tare Squid & Prună 20 mm pentru cârlig
- Pop-up 12 mm Squid & Cranberry ca "wafter" deasupra cârligului

Andrei, felicitări pentru captură și mulțumim pentru încredere. Un premiu cadou e deja pe drum către tine.`,
    coverImageUrl: "/backgroundcategorii.png",
    publishedDaysAgo: 15,
    tagSlugs: ["capturi"],
  },
  {
    title: "Lansare: aromă nouă — Ananas & Banana la pop-ups",
    slug: "lansare-ananas-banana",
    excerpt:
      "După șase luni de teste în lacuri diferite, adăugăm oficial în gamă aroma Ananas & Banana. Disponibilă la 10 mm și 12 mm.",
    content: `Vara trecută am început să testăm o aromă nouă, care combină ananasul copt cu banana — un profil fructat tropical care, surprinzător, a funcționat excelent și în apele reci.

După 6 luni de teste, în peste 40 de sesiuni de pescuit, am decis să adăugăm oficial Ananas & Banana în gamă. Este disponibilă acum la:
- Pop-ups 10 mm
- Pop-ups 12 mm
- Wafters 8 mm dumbells

**De ce funcționează?**
Profilul dulce-acrișor atrage rapid atenția peștelui, iar compoziția îl ține în zonă mai mult timp decât aromele monocromatice. O alegere excelentă pentru sesiuni scurte (6-12 ore).

**Recomandare:**
Combină cu boilies tare Squid & Cranberry pentru nădă — contrastul dintre fructe tropicale și crustaceu declanșează mușcături chiar și pe pești precauți.

Disponibilă online de săptămâna viitoare. Stoc limitat la primul lot.`,
    coverImageUrl: "/backgroundcategorii.png",
    publishedDaysAgo: 22,
    tagSlugs: ["noutati", "nada"],
  },
  {
    title: "Echipamentul de bază pentru un weekend la crap",
    slug: "echipament-weekend-crap",
    excerpt:
      "Ce să nu uiți acasă. O listă verificată de echipa noastră după zeci de sesiuni pe lacurile din Moldova și România.",
    content: `Dacă ieși prima oară la un weekend de pescuit la crap, lista asta îți poate salva toate cele 48 de ore. Am pus cap la cap ce folosim noi constant — nu e "top 10", e ceea ce trebuie să ai.

**Obligatoriu:**
1. 2-3 lansete 3.6m / 3.5 lbs cu mulinete 8000-10000
2. Suport hard (rod pod sau banksticks) cu senzori sonori
3. Saltea de primire largă, anti-alunecare
4. Juvelnic mare și sac de cântărire
5. Cântar digital (până la 30 kg)

**Nadă — de la Poseidon Baits 😉:**
- 3-5 kg boilies pentru nădit (20-24 mm)
- 1 pachet boilies tare pentru cârlig
- 2-3 tipuri de pop-ups (arome diferite)
- Pelete 6 mm, 1-2 kg
- Aditiv lichid (melasă sau CSL)

**De confort:**
- Cort/bivvy rezistent la vânt
- Saltea gonflabilă sau pat pliant
- Lanternă cu cap + lanternă de rezervă
- 15L de apă minerală + mâncare pentru 72h

**Nu uita:**
- Trusa de montaje (ace, inele, plumbi, fire)
- Trusa medicală de bază
- Documentele + permisul

Un weekend bine pregătit înseamnă pești mai mulți și stres zero.`,
    coverImageUrl: "/backgroundcategorii.png",
    publishedDaysAgo: 30,
    tagSlugs: ["ghiduri", "echipament"],
  },
  {
    title: "Poseidon Baits Cup 2026 — înscrieri deschise",
    slug: "poseidon-baits-cup-2026",
    excerpt:
      "5-7 iunie, lacul Costești-Stânca. 20 de standuri, premii în bani și produse, team Poseidon Baits prezent la prize-giving.",
    content: `Anul acesta organizăm prima ediție a competiției Poseidon Baits Cup, pe lacul Costești-Stânca. Scopul: să adunăm comunitatea celor care folosesc zilnic nadă de competiție și să dăm ocazia echipelor amatoare să pescuiască la același nivel cu cele profesioniste.

**Detalii:**
- **Când:** 5-7 iunie 2026
- **Unde:** lacul Costești-Stânca, sector competiție
- **Standuri:** 20 (40 concurenți)
- **Taxă:** 600 lei / echipă (include cazare în bivvy și 3 mese calde)
- **Premii:**
  - Locul 1: 15.000 lei + produse Poseidon Baits
  - Locul 2: 8.000 lei + produse
  - Locul 3: 4.000 lei + produse
  - Cel mai mare crap: 5.000 lei
  - Cea mai mare greutate: 3.000 lei

**Reguli:**
- 2 concurenți per echipă
- Maxim 3 lansete / echipă
- Nadă liberă (orice producător)
- Pește vedetă: doar crapul, 3+ kg

**Înscrieri:** trimite un email la cup@poseidonbaits.md cu numele echipei, date de contact și dovada achitării taxei. Locurile se închid la 40 de participanți.

Te așteptăm!`,
    coverImageUrl: "/backgroundcategorii.png",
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
    const publishedAt = new Date(
      Date.now() - post.publishedDaysAgo * 24 * 60 * 60 * 1000,
    );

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
        .set({
          title: post.title,
          excerpt: post.excerpt,
          content: post.content,
          coverImageUrl: post.coverImageUrl,
          status: "published",
          publishedAt,
          updatedAt: new Date(),
        })
        .where(eq(blogPosts.id, postId));
      await db.delete(blogPostTags).where(eq(blogPostTags.postId, postId));
    } else {
      const [row] = await db
        .insert(blogPosts)
        .values({
          title: post.title,
          slug: post.slug,
          excerpt: post.excerpt,
          content: post.content,
          coverImageUrl: post.coverImageUrl,
          status: "published",
          publishedAt,
        })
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

  console.log("→ Seeding blog posts & tags...");
  await upsertBlog();
  console.log(`  ${BLOG_POSTS.length} posts, ${BLOG_TAGS.length} tags`);

  console.log("✅ Seed complete");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
