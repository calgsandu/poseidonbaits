import assert from "node:assert/strict";
import test from "node:test";
import { parseIdList, parsePage, parsePrice, parseSearch } from "./search-params";

test("page is always a whole number the database accepts", () => {
  assert.equal(parsePage("3"), 3);
  assert.equal(parsePage("1.3"), 1);
  assert.equal(parsePage("0"), 1);
  assert.equal(parsePage("abc"), 1);
  assert.equal(parsePage("Infinity"), 1000);
  assert.equal(parsePage(undefined), 1);
});

test("ids and prices outside the column range are dropped", () => {
  assert.deepEqual(parseIdList("4,x,1.5,-2,99999999999,7"), [4, 7]);
  assert.equal(parseIdList(Array(200).fill(1).join(",")).length, 50);
  assert.equal(parsePrice("12.5"), 12.5);
  assert.equal(parsePrice("0"), 0);
  assert.equal(parsePrice("1e300"), undefined);
  assert.equal(parsePrice("-1"), undefined);
});

test("search text is capped", () => {
  assert.equal(parseSearch("  boilies "), "boilies");
  assert.equal(parseSearch("a".repeat(5000))?.length, 100);
  assert.equal(parseSearch("  "), undefined);
});
