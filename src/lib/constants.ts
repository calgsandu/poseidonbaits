export const SHIPPING = {
  defaultCost: 50,
  freeThreshold: 500,
};

export const SITE = {
  name: "POSEIDON BAITS",
  legalName: "SRL POSEIDON BAITS",
  tagline:
    "Magazin de nadă pentru pescuit profesional și amator. Testate în regim de competiție.",
  phone: "0790 41 210",
  phoneHref: "tel:+37379041210",
  address: "Cantemir, Moldova",
  social: {
    facebook: "#",
    instagram: "#",
    whatsapp: "#",
  },
};

export type NavCategory = {
  name: string;
  slug: string;
  subcategories?: NavCategory[];
};

export const NAV_CATEGORIES: NavCategory[] = [
  { name: "Pop-ups", slug: "pop-ups" },
  { name: "Wafters", slug: "wafters" },
  {
    name: "Alune Tigrate",
    slug: "alune-tigrate",
    subcategories: [
      { name: "Tigernuts Uscate", slug: "tigernuts-uscate" },
      { name: "Alune pentru Cârlig", slug: "alune-carlig" },
      { name: "Produse Derivate", slug: "derivate-alune" },
    ],
  },
  { name: "Boilies de Cârlig", slug: "boilies-carlig" },
  { name: "Cânepă", slug: "canepa" },
  { name: "Mix PVA", slug: "mix-pva" },
  {
    name: "Boilies pentru Nădit",
    slug: "boilies-nadit",
    subcategories: [
      { name: "Solubil 24mm", slug: "boilies-nadit-solubil" },
      { name: "Semi-Solubil", slug: "boilies-nadit-semi-solubil" },
      { name: "Tare", slug: "boilies-nadit-tare" },
      { name: "Tare Melci", slug: "boilies-nadit-tare-melci" },
    ],
  },
  {
    name: "Pelete",
    slug: "pelete",
    subcategories: [
      { name: "Method Feeder 2-3mm", slug: "pelete-method-feeder" },
      { name: "Crap & Amur 4-6mm", slug: "pelete-crap-amur" },
    ],
  },
  { name: "Pastă Solubilă", slug: "pasta-solubila" },
  {
    name: "Aditivi Lichizi",
    slug: "aditivi-lichizi",
    subcategories: [
      { name: "Melasă", slug: "melasa" },
      { name: "CSL", slug: "csl" },
      { name: "Sirop de Porumb", slug: "sirop-porumb" },
      { name: "Aditivi Clasici", slug: "aditivi-clasici" },
    ],
  },
  { name: "Arome Spray", slug: "arome-spray" },
];
