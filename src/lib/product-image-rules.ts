export type ImageOptionValue = {
  optionTypeId: number;
  optionValueId: number;
};

export type RuleImage = {
  sortOrder: number;
  optionValues: ImageOptionValue[];
};

export function findMatchingImageIndex(
  images: RuleImage[],
  selected: Record<number, number | null>,
): number | null {
  let bestIndex: number | null = null;
  let bestSpecificity = -1;
  let bestSortOrder = Number.POSITIVE_INFINITY;

  images.forEach((image, index) => {
    if (image.optionValues.length === 0) return;

    const matches = image.optionValues.every(
      (value) => selected[value.optionTypeId] === value.optionValueId,
    );
    if (!matches) return;

    const specificity = image.optionValues.length;
    if (
      specificity > bestSpecificity ||
      (specificity === bestSpecificity && image.sortOrder < bestSortOrder)
    ) {
      bestIndex = index;
      bestSpecificity = specificity;
      bestSortOrder = image.sortOrder;
    }
  });

  return bestIndex;
}

export function getAdjacentImageIndex(
  current: number,
  count: number,
  direction: -1 | 1,
): number {
  if (count <= 0) return 0;
  return (current + direction + count) % count;
}

export function isImageRuleSupportedByVariants(
  rule: ImageOptionValue[],
  variants: ImageOptionValue[][],
): boolean {
  if (rule.length === 0) return false;

  return variants.some((variant) =>
    rule.every((required) =>
      variant.some(
        (value) =>
          value.optionTypeId === required.optionTypeId &&
          value.optionValueId === required.optionValueId,
      ),
    ),
  );
}

// A variant's photos often look near-identical to the other variant's, so
// jumping the index alone reads as "nothing happened". Showing only the
// selected variant's images (plus the untagged ones, which belong to every
// variant) makes the switch visible in the thumbnails too.
export function filterImagesBySelection<T extends RuleImage>(
  images: T[],
  selected: Record<number, number | null>,
): T[] {
  const hasMatch = images.some(
    (image) =>
      image.optionValues.length > 0 &&
      image.optionValues.every(
        (value) => selected[value.optionTypeId] === value.optionValueId,
      ),
  );
  if (!hasMatch) return images;

  return images.filter(
    (image) =>
      image.optionValues.length === 0 ||
      image.optionValues.every(
        (value) => selected[value.optionTypeId] === value.optionValueId,
      ),
  );
}
