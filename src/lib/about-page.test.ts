import assert from "node:assert/strict";
import test from "node:test";
import {
  aboutExtrasSchema,
  DEFAULT_ABOUT_EXTRAS,
  parseAboutExtras,
} from "./about-page";

test("the default timeline can be saved as it is", () => {
  assert.deepEqual(
    aboutExtrasSchema.parse(DEFAULT_ABOUT_EXTRAS),
    DEFAULT_ABOUT_EXTRAS,
  );
});

// The shop's own "Despre noi" text, as saved in the admin on 2026-12-25.
const PAGE_TEXT = `
Cum a început
Totul a pornit în 2015, dintr-o nevoie simplă: voiam o nadă în care să avem încredere atunci când stăm pe baltă.
În 2021 am devenit vicecampioni ai Moldovei.
2020: locul 1 și Big Fish, Închiderea sezonului, Văsieni
2023: locul 1 și Big Fish, Cupa GoldCarp, Văsieni
2023: locul 1 pe sector, Cupa Internațională Potaissa
2023: locul 1, Cupa Sportex
2024: locul 1, Boiles Special Cup, Hermes Periș
2024: locul 1, sector B, Cupa Prieteniei, Carp Arena Cărpănoaia 2
2024: locul 1, Cupa Rezistenței, Doripesco
2025: locul 1 pe sector, Cupa Rezistenței, Brădeni
2026: locul 2, Individual Cup Carpologia
`.toLowerCase();

test("the default timeline only uses words from the shop's own text", () => {
  for (const { title, text } of DEFAULT_ABOUT_EXTRAS.timeline) {
    for (const words of [title, ...text.split("\n")]) {
      assert.ok(PAGE_TEXT.includes(words.toLowerCase()), words);
    }
  }
});

test("an emptied timeline stays empty", () => {
  const empty = { photos: [], timelineTitle: "", timeline: [] };
  assert.deepEqual(parseAboutExtras(JSON.stringify(empty)), empty);
});

test("missing or damaged data falls back to the default", (t) => {
  t.mock.method(console, "error", () => {});
  for (const value of [null, "", "{not json", '{"photos":1}']) {
    assert.equal(parseAboutExtras(value), DEFAULT_ABOUT_EXTRAS);
  }
});

test("a moment needs a year and some words", () => {
  const save = (entry: object) =>
    aboutExtrasSchema.safeParse({ ...DEFAULT_ABOUT_EXTRAS, timeline: [entry] })
      .success;
  assert.equal(save({ year: "2015", title: "Start", text: "" }), true);
  assert.equal(save({ year: " ", title: "Start", text: "" }), false);
  assert.equal(save({ year: "2015", title: "", text: "Locul 1" }), true);
  assert.equal(save({ year: "2015", title: "", text: "" }), false);
});

test("a year keeps its photo only if the address is valid", () => {
  const save = (photoUrl: string) =>
    aboutExtrasSchema.safeParse({
      ...DEFAULT_ABOUT_EXTRAS,
      timeline: [{ year: "2015", title: "Start", text: "", photoUrl }],
    });
  const url = "https://res.cloudinary.com/demo/image/upload/a.jpg";
  assert.equal(save(url).data?.timeline[0].photoUrl, url);
  assert.equal(save("a.jpg").success, false);
});
