import assert from "node:assert/strict";
import test from "node:test";
import { getStockChange } from "./order-stock";

test("cancelling or refunding puts the stock back once", () => {
  assert.equal(getStockChange("pending", "cancelled"), 1);
  assert.equal(getStockChange("delivered", "refunded"), 1);
  assert.equal(getStockChange("cancelled", "refunded"), 0);
  assert.equal(getStockChange("cancelled", "cancelled"), 0);
});

test("reopening a cancelled order takes the stock again", () => {
  assert.equal(getStockChange("cancelled", "confirmed"), -1);
});

test("moving an order along does not touch the stock", () => {
  assert.equal(getStockChange("pending", "confirmed"), 0);
  assert.equal(getStockChange("shipped", "delivered"), 0);
});
