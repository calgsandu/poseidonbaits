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

export type NavCategory = { name: string; slug: string };

export const NAV_CATEGORIES: NavCategory[] = [
  { name: "Pop-ups", slug: "pop-ups" },
  { name: "Wafters", slug: "wafters" },
  { name: "Boilies", slug: "boilies" },
  { name: "Groundbait", slug: "groundbait" },
  { name: "MIX p-u PVA", slug: "mix-pva" },
  { name: "Pelete", slug: "pelete" },
  { name: "Semințe", slug: "seminte" },
  { name: "Feeder", slug: "feeder" },
  { name: "Pasta", slug: "pasta-solubila" },
  { name: "Aditivi", slug: "aditivi" },
];
