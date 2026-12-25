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

test("a moment needs a year and a title", () => {
  const save = (entry: object) =>
    aboutExtrasSchema.safeParse({ ...DEFAULT_ABOUT_EXTRAS, timeline: [entry] })
      .success;
  assert.equal(save({ year: "2015", title: "Start", text: "" }), true);
  assert.equal(save({ year: " ", title: "Start", text: "" }), false);
  assert.equal(save({ year: "2015", title: "", text: "" }), false);
});
