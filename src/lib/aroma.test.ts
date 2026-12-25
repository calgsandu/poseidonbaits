import assert from "node:assert/strict";
import { test } from "node:test";
import { getAroma } from "./aroma";

test("the aroma colour comes from the product name, diacritics or not", () => {
  assert.equal(getAroma("Wafters Căpșună").strong, "#e0334f");
  assert.equal(getAroma("WAFTERS CAPSUNA").strong, "#e0334f");
  assert.equal(getAroma("Pop-up Fructe de Pădure Duo Roș/Galben").strong, "#8a2f9b");
});

test("mixes use the listed priority, unknown names use the default", () => {
  assert.equal(getAroma("Mix PVA Tigernuts Competition").strong, "#9a6a3a");
  assert.equal(getAroma("Alună Tigrată Mango").strong, "#f08a1d");
  assert.equal(getAroma("Produs nou").strong, "#1b5ba3");
});
