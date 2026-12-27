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
  imageUrl?: string | null;
  subcategories?: NavCategory[];
};
