export type BaitKind = "popup" | "wafter" | "sinking" | "cloud" | "pva" | "bed";

export type BaitBehavior = { kind: BaitKind; title: string; text: string };

/** What each kind of bait does in the water, by category slug. */
const BEHAVIORS: Record<string, BaitBehavior> = {
  "pop-up": {
    kind: "popup",
    title: "Plutește deasupra fundului",
    text: "Rămâne la vedere și pe mâl, și în iarbă.",
  },
  wafters: {
    kind: "wafter",
    title: "Abia se ridică de pe fund",
    text: "E echilibrată cu cârligul, iar crapul o trage ușor.",
  },
  "boilies-carlig": {
    kind: "sinking",
    title: "Stă pe fund, pe firul de păr",
    text: "Nada clasică, chiar lângă locul nădit.",
  },
  "alune-carlig": {
    kind: "sinking",
    title: "Stă pe fund, pe firul de păr",
    text: "Tare, ține mult timp pe cârlig.",
  },
  groundbait: {
    kind: "cloud",
    title: "Se desface în nor",
    text: "Mirosul se întinde în apă și aduce peștele.",
  },
  "groundbait-crap": {
    kind: "cloud",
    title: "Se desface în nor",
    text: "Mirosul se întinde în apă și aduce peștele.",
  },
  groundbaitfeeder: {
    kind: "cloud",
    title: "Se desface în nor",
    text: "Mirosul se întinde în apă și aduce peștele.",
  },
  "mix-pva": {
    kind: "pva",
    title: "Cade chiar lângă cârlig",
    text: "Plasa PVA se topește, iar mixul rămâne grămadă.",
  },
  "boilies-nadit": {
    kind: "bed",
    title: "Face patul de nadă",
    text: "Ține crapul pe loc cât pescuiești.",
  },
  "boilies-nadit-semi-solubil": {
    kind: "bed",
    title: "Face patul de nadă",
    text: "Se înmoaie încet și lasă gust în apă.",
  },
  "boilies-nadit-tare": {
    kind: "bed",
    title: "Face patul de nadă",
    text: "Rezistă mult pe fund, și la partide lungi.",
  },
  pelete: { kind: "bed", title: "Se topesc pe fund", text: "Lasă gust și boabe mărunte de căutat." },
  "pelete-method-feeder": {
    kind: "bed",
    title: "Se topesc pe fund",
    text: "Lasă gust și boabe mărunte de căutat.",
  },
  "pelete-crap-amur": {
    kind: "bed",
    title: "Se topesc pe fund",
    text: "Lasă gust și boabe mărunte de căutat.",
  },
};

export function getBaitBehavior(categorySlug: string | null | undefined): BaitBehavior | null {
  return (categorySlug && BEHAVIORS[categorySlug]) || null;
}
