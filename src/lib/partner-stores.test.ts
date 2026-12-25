import assert from "node:assert/strict";
import test from "node:test";
import {
  contactHref,
  parsePartnerStores,
  partnerStoresSchema,
} from "./partner-stores";

const store = {
  id: "a",
  image: null,
  name: "Magazin",
  address: "Str. Exemplu 1\nCantemir",
  contact: "0790 41 210",
};

test("saved stores are read back in the same order", () => {
  const stores = [store, { ...store, id: "b", name: "Al doilea" }];
  assert.deepEqual(parsePartnerStores(JSON.stringify(stores)), stores);
});

test("missing or damaged data means no stores", (t) => {
  t.mock.method(console, "error", () => {});
  for (const value of [null, "", "{not json", '{"a":1}']) {
    assert.deepEqual(parsePartnerStores(value), []);
  }
});

test("a store needs a title, but not a photo", () => {
  assert.equal(partnerStoresSchema.safeParse([store]).success, true);
  assert.equal(
    partnerStoresSchema.safeParse([{ ...store, name: " " }]).success,
    false,
  );
});

test("only whole phones, emails and web addresses become links", () => {
  assert.equal(contactHref("0790 41 210"), "tel:079041210");
  assert.equal(contactHref("+373 (790) 41-210"), "tel:+37379041210");
  assert.equal(contactHref("magazin@exemplu.md"), "mailto:magazin@exemplu.md");
  assert.equal(contactHref("https://exemplu.md/a"), "https://exemplu.md/a");
  assert.equal(contactHref("Luni-Vineri 9-18"), null);
  assert.equal(contactHref("javascript:alert(1)"), null);
});
