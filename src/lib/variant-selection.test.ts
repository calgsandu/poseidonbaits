import assert from "node:assert/strict";
import test from "node:test";
import {
  dropIncompleteVariants,
  findVariantByFilter,
  findVariantByPhoto,
  pickVariant,
} from "./variant-selection";

const DIAMETER = 1;
const SHAPE = 2;
const TYPE = 3;

function variant(id: string, stock: number, options: Record<number, number>) {
  return {
    id,
    stock,
    options: Object.entries(options).map(([typeId, valueId]) => ({
      typeId: Number(typeId),
      valueId,
    })),
  };
}

test("switches the other options when the clicked value needs it", () => {
  const sphere14 = variant("14-sferica", 6, { [DIAMETER]: 14, [SHAPE]: 1, [TYPE]: 9 });
  const snail16 = variant("16-melc", 5, { [DIAMETER]: 16, [SHAPE]: 2, [TYPE]: 9 });
  const variants = [sphere14, snail16];

  assert.equal(pickVariant(variants, sphere14, DIAMETER, 16, []), snail16);
  assert.equal(pickVariant(variants, sphere14, SHAPE, 2, []), snail16);
  assert.equal(pickVariant(variants, snail16, DIAMETER, 14, []), sphere14);
});

test("keeps the other options when that combination exists", () => {
  const current = variant("a", 1, { [DIAMETER]: 14, [SHAPE]: 2 });
  const other = variant("b", 1, { [DIAMETER]: 16, [SHAPE]: 1 });
  const same = variant("c", 0, { [DIAMETER]: 16, [SHAPE]: 2 });

  assert.equal(pickVariant([current, other, same], current, DIAMETER, 16, []), same);
});

test("honours recent clicks first, so every variant stays reachable", () => {
  const start = variant("start", 1, { [DIAMETER]: 1, [SHAPE]: 1, [TYPE]: 1 });
  const decoy = variant("decoy", 1, { [DIAMETER]: 2, [SHAPE]: 2, [TYPE]: 1 });
  const target = variant("target", 1, { [DIAMETER]: 1, [SHAPE]: 2, [TYPE]: 2 });
  const variants = [start, decoy, target];

  assert.equal(pickVariant(variants, decoy, DIAMETER, 1, [SHAPE]), target);
});

test("prefers an in-stock variant when several fit equally", () => {
  const current = variant("a", 1, { [DIAMETER]: 14, [SHAPE]: 1 });
  const empty = variant("b", 0, { [DIAMETER]: 16, [SHAPE]: 2 });
  const stocked = variant("c", 3, { [DIAMETER]: 16, [SHAPE]: 3 });

  assert.equal(pickVariant([current, empty, stocked], current, DIAMETER, 16, []), stocked);
});

test("reaches variants that lack one of the option types", () => {
  const current = variant("a", 5, { [DIAMETER]: 48, [TYPE]: 9 });
  const partial = variant("b", 20, { [DIAMETER]: 8 });

  assert.equal(pickVariant([current, partial], current, DIAMETER, 8, []), partial);
});

test("leaves out variants that a more specific one covers", () => {
  const noWeight = variant("a", 10, { [DIAMETER]: 20 });
  const withWeight = variant("b", 10, { [DIAMETER]: 20, [TYPE]: 3 });
  const noOptions = variant("c", 10, {});
  const otherDiameter = variant("d", 10, { [DIAMETER]: 8 });

  assert.deepEqual(
    dropIncompleteVariants([noWeight, withWeight, noOptions, otherDiameter]),
    [withWeight, otherDiameter],
  );
  assert.deepEqual(dropIncompleteVariants([noOptions]), [noOptions]);
});

test("finds the variant that fits every ticked filter", () => {
  const small = variant("8", 5, { [DIAMETER]: 8, [SHAPE]: 1 });
  const soldOut = variant("10-round", 0, { [DIAMETER]: 10, [SHAPE]: 1 });
  const stocked = variant("10-dumbell", 5, { [DIAMETER]: 10, [SHAPE]: 2 });
  const variants = [small, soldOut, stocked];

  assert.equal(findVariantByFilter(variants, { [DIAMETER]: [10] }), stocked);
  assert.equal(findVariantByFilter(variants, { [DIAMETER]: [8, 10] }), small);
  assert.equal(
    findVariantByFilter(variants, { [DIAMETER]: [10], [SHAPE]: [1] }),
    soldOut,
  );
  assert.equal(
    findVariantByFilter(variants, { [DIAMETER]: [8], [SHAPE]: [2] }),
    null,
  );
});

test("opens on the variant of the main photo", () => {
  const small = variant("250", 5, { [TYPE]: 26 });
  const large = variant("500", 0, { [TYPE]: 27 });
  const photo = (...ids: number[]) => ({
    optionValues: ids.map((optionValueId) => ({ optionTypeId: TYPE, optionValueId })),
  });

  assert.equal(findVariantByPhoto([small, large], photo(27)), large);
  assert.equal(findVariantByPhoto([small, large], photo(99)), null);
  assert.equal(findVariantByPhoto([small, large], photo()), null);
  assert.equal(findVariantByPhoto([small, large], undefined), null);
});
