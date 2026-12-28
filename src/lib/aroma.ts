/** `tint` sits behind the product photo, `strong` is the colour of the bait itself. */
export type Aroma = { tint: string; strong: string };

const DEFAULT_AROMA: Aroma = { tint: "#dff0f6", strong: "#1b5ba3" };

// First match wins, so mixes ("Squid & Prună") are listed before their parts.
// ponytail: guessed from the product name; add a colour field in admin if a
// name ever stops telling the aroma.
const AROMAS: [RegExp, Aroma][] = [
  [/fructe de padure|mulberry/, { tint: "#f0e1f4", strong: "#8a2f9b" }],
  [/pruna/, { tint: "#e6e0f5", strong: "#51348c" }],
  [/crab/, { tint: "#ffdfd3", strong: "#d2451f" }],
  [/cranberry|capsuna|trandafir|bubble|tutti/, { tint: "#ffe0e6", strong: "#e0334f" }],
  [/krill|duchesse|squid/, { tint: "#ffe3d8", strong: "#f0683c" }],
  [/mango|piersic/, { tint: "#ffead0", strong: "#f08a1d" }],
  [/ananas|banana|porumb|corn/, { tint: "#fff3c2", strong: "#efbf00" }],
  [/usturoi|scopex|miere/, { tint: "#f5eed9", strong: "#c4a45c" }],
  [/amur|novac|green/, { tint: "#e2f3dc", strong: "#55a03f" }],
  [/canepa/, { tint: "#e9edda", strong: "#76853f" }],
  [/frankfurt/, { tint: "#f5dfd3", strong: "#ad5a3c" }],
  [/tiger|tigrat|melasa|csl|fishmeal|seminte/, { tint: "#f1e6d7", strong: "#9a6a3a" }],
];

export function getAroma(name: string): Aroma {
  const plain = name.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  return AROMAS.find(([pattern]) => pattern.test(plain))?.[1] ?? DEFAULT_AROMA;
}
