import assert from "node:assert/strict";
import test from "node:test";
import { getUnitPrice, mergeFreshItems } from "./cart";

const line = (key: string, unitPrice: number, quantity = 1, maxStock = 99) => ({
  key,
  unitPrice,
  quantity,
  maxStock,
});

test("a variant without its own price uses the product price", () => {
  assert.equal(getUnitPrice(70, null), 70);
  assert.equal(getUnitPrice(70, 0), 70);
  assert.equal(getUnitPrice(70, 85), 85);
});

test("saved lines take the current price and keep the chosen quantity", () => {
  const saved = [line("a", 30, 4)];
  assert.deepEqual(mergeFreshItems(saved, saved, [line("a", 70, 4)]), [
    line("a", 70, 4),
  ]);
});

test("changes made while the request was running survive", () => {
  const sent = [line("a", 30, 1), line("b", 10)];
  const current = [line("a", 30, 3), line("c", 5)];
  assert.deepEqual(
    mergeFreshItems(current, sent, [line("a", 70, 1), line("b", 10)]),
    [line("a", 70, 3), line("c", 5)],
  );
});

test("lines no longer sold are dropped and quantity follows the stock", () => {
  const saved = [line("gone", 30), line("low", 30, 10)];
  assert.deepEqual(mergeFreshItems(saved, saved, [null, line("low", 30, 10, 2)]), [
    line("low", 30, 2, 2),
  ]);
});

test("a line that turns into an existing variant line is added to it", () => {
  const saved = [line("p:base", 30, 4), line("p:v", 70, 4), line("q", 5)];
  assert.deepEqual(
    mergeFreshItems(saved, saved, [
      line("p:v", 70, 4, 40),
      line("p:v", 70, 4, 40),
      line("q", 5),
    ]),
    [line("p:v", 70, 8, 40), line("q", 5)],
  );
  assert.deepEqual(
    mergeFreshItems(saved.slice(0, 2), saved.slice(0, 2), [
      line("p:v", 70, 4, 6),
      line("p:v", 70, 4, 6),
    ]),
    [line("p:v", 70, 6, 6)],
  );
});
