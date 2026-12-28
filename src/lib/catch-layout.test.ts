import assert from "node:assert/strict";
import test from "node:test";
import { arrangeHome, splitColumns } from "./catch-layout";

const WIDE = 16 / 9;
const PHOTO = 4 / 3;
const TALL = 2 / 3;

test("home: the widest photo leads and the rest are stacked beside it", () => {
  const plan = arrangeHome([PHOTO, WIDE, TALL]);
  assert.equal(plan.lead, 1);
  assert.deepEqual(plan.rest, [0, 2]);
  assert.equal(plan.stacked, true);
  assert.ok(Math.abs(plan.width - 2.222) < 0.01);
});

test("home: tall photos go side by side, so the block does not fill the screen", () => {
  const plan = arrangeHome([TALL, TALL, TALL]);
  assert.equal(plan.stacked, false);
  assert.ok(Math.abs(plan.width - 2) < 0.01);
  assert.equal(arrangeHome([TALL]).width, TALL);
  assert.deepEqual(arrangeHome([WIDE, PHOTO]).rest, [1]);
});

test("gallery: columns end close together and keep the admin's order", () => {
  assert.deepEqual(splitColumns([WIDE, PHOTO, TALL], 2), [[0, 1], [2]]);
  assert.deepEqual(splitColumns([PHOTO], 2), [[0]]);
  const all = splitColumns(Array.from({ length: 20 }, (_, i) => [WIDE, PHOTO, TALL][i % 3]!), 3);
  assert.deepEqual(all.flat().sort((a, b) => a - b), Array.from({ length: 20 }, (_, i) => i));
});
