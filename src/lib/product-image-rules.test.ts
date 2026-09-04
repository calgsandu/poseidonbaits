import assert from "node:assert/strict";
import test from "node:test";
import {
  filterImagesBySelection,
  findMatchingImageIndex,
  getAdjacentImageIndex,
  isImageRuleSupportedByVariants,
} from "./product-image-rules";

const images = [
  { sortOrder: 0, optionValues: [] },
  {
    sortOrder: 1,
    optionValues: [{ optionTypeId: 1, optionValueId: 10 }],
  },
  {
    sortOrder: 2,
    optionValues: [
      { optionTypeId: 1, optionValueId: 10 },
      { optionTypeId: 2, optionValueId: 20 },
    ],
  },
];

test("prefers the most specific matching image", () => {
  assert.equal(findMatchingImageIndex(images, { 1: 10, 2: 20 }), 2);
});

test("matches a one-value rule for a partial selection", () => {
  assert.equal(findMatchingImageIndex(images, { 1: 10, 2: null }), 1);
});

test("uses gallery order for equal specificity", () => {
  assert.equal(
    findMatchingImageIndex(
      [
        { sortOrder: 4, optionValues: images[1].optionValues },
        { sortOrder: 3, optionValues: images[1].optionValues },
      ],
      { 1: 10 },
    ),
    1,
  );
});

test("ignores general images and returns null without a match", () => {
  assert.equal(findMatchingImageIndex(images, { 1: 99 }), null);
  assert.equal(findMatchingImageIndex([images[0]], {}), null);
});

test("wraps adjacent image indexes", () => {
  assert.equal(getAdjacentImageIndex(0, 3, -1), 2);
  assert.equal(getAdjacentImageIndex(2, 3, 1), 0);
  assert.equal(getAdjacentImageIndex(1, 3, -1), 0);
});

test("returns zero when navigating an empty gallery", () => {
  assert.equal(getAdjacentImageIndex(0, 0, 1), 0);
});

test("accepts a rule contained by at least one real variant", () => {
  const variants = [
    [
      { optionTypeId: 1, optionValueId: 10 },
      { optionTypeId: 2, optionValueId: 20 },
    ],
    [
      { optionTypeId: 1, optionValueId: 11 },
      { optionTypeId: 2, optionValueId: 20 },
    ],
  ];

  assert.equal(
    isImageRuleSupportedByVariants(
      [{ optionTypeId: 1, optionValueId: 10 }],
      variants,
    ),
    true,
  );
  assert.equal(
    isImageRuleSupportedByVariants(
      [
        { optionTypeId: 1, optionValueId: 10 },
        { optionTypeId: 2, optionValueId: 20 },
      ],
      variants,
    ),
    true,
  );
});

test("rejects values that exist only across different variants", () => {
  const variants = [
    [
      { optionTypeId: 1, optionValueId: 10 },
      { optionTypeId: 2, optionValueId: 21 },
    ],
    [
      { optionTypeId: 1, optionValueId: 11 },
      { optionTypeId: 2, optionValueId: 20 },
    ],
  ];

  assert.equal(
    isImageRuleSupportedByVariants(
      [
        { optionTypeId: 1, optionValueId: 10 },
        { optionTypeId: 2, optionValueId: 20 },
      ],
      variants,
    ),
    false,
  );
});

test("keeps only the selected variant's images plus the untagged ones", () => {
  assert.deepEqual(
    filterImagesBySelection(images, { 1: 10, 2: null }).map((i) => i.sortOrder),
    [0, 1],
  );
});

test("falls back to the whole gallery when nothing matches", () => {
  assert.deepEqual(
    filterImagesBySelection(images, { 1: 99, 2: null }).map((i) => i.sortOrder),
    [0, 1, 2],
  );
});
