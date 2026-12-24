import assert from "node:assert/strict";
import test from "node:test";
import { SHIPPING } from "./constants";
import { getShippingCost, parseShippingAmount, toShippingRates } from "./shipping";

test("uses the values saved in admin", () => {
  assert.deepEqual(
    toShippingRates([
      { key: "shipping_cost_default", value: "100" },
      { key: "free_shipping_threshold", value: " 3000 " },
    ]),
    { defaultCost: 100, freeThreshold: 3000 },
  );
});

test("falls back per value when a setting is missing or unusable", () => {
  assert.deepEqual(toShippingRates([]), SHIPPING);
  assert.deepEqual(
    toShippingRates([
      { key: "shipping_cost_default", value: "" },
      { key: "free_shipping_threshold", value: "3000" },
    ]),
    { defaultCost: SHIPPING.defaultCost, freeThreshold: 3000 },
  );
});

test("an empty, negative or non-numeric price is refused, zero is allowed", () => {
  for (const value of [undefined, "", "  ", "-5", "abc", "49,99", "Infinity"]) {
    assert.equal(parseShippingAmount(value), null, String(value));
  }
  assert.equal(parseShippingAmount("0"), 0);
  assert.equal(parseShippingAmount("49.99"), 49.99);
});

test("shipping is free from the threshold up", () => {
  const rates = { defaultCost: 100, freeThreshold: 3000 };
  assert.equal(getShippingCost(2999.99, rates), 100);
  assert.equal(getShippingCost(3000, rates), 0);
});
