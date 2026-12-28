type SelectableVariant = {
  stock: number;
  options: { typeId: number; valueId: number }[];
};

function valueOf(variant: SelectableVariant, typeId: number): number | null {
  return variant.options.find((o) => o.typeId === typeId)?.valueId ?? null;
}

// A variant whose options are all contained in a more specific one ("20 mm" next
// to "20 mm, 3 kg") is missing an option, so the customer couldn't tell what
// they'd be buying. Those are left out of the page.
export function dropIncompleteVariants<T extends SelectableVariant>(
  variants: T[],
): T[] {
  return variants.filter(
    (v) =>
      !variants.some(
        (other) =>
          other.options.length > v.options.length &&
          v.options.every((o) => valueOf(other, o.typeId) === o.valueId),
      ),
  );
}

// Clicking a value always lands on a real variant: it keeps as many of the
// current options as possible and switches the ones that don't fit. Options
// are kept in order of how recently they were clicked, so clicking a variant's
// values one after another always reaches it.
export function pickVariant<T extends SelectableVariant>(
  variants: T[],
  current: T,
  typeId: number,
  valueId: number,
  recentTypeIds: number[],
): T {
  let candidates = variants.filter((v) => valueOf(v, typeId) === valueId);

  const keepOrder = [...recentTypeIds, ...current.options.map((o) => o.typeId)];
  for (const keepId of keepOrder) {
    if (keepId === typeId) continue;
    const kept = candidates.filter(
      (v) => valueOf(v, keepId) === valueOf(current, keepId),
    );
    if (kept.length > 0) candidates = kept;
  }

  return candidates.find((v) => v.stock > 0) ?? candidates[0] ?? current;
}

// The variant a filtered product list should show: it has one of the ticked
// values for every filtered option. In-stock variants go first.
export function findVariantByFilter<T extends SelectableVariant>(
  variants: T[],
  valueIdsByType: Record<number, number[]>,
): T | null {
  const matches = dropIncompleteVariants(variants).filter((v) =>
    Object.entries(valueIdsByType).every(([typeId, valueIds]) => {
      const valueId = valueOf(v, Number(typeId));
      return valueId !== null && valueIds.includes(valueId);
    }),
  );
  return matches.find((v) => v.stock > 0) ?? matches[0] ?? null;
}

// The variant the product page opens on: the one in the main photo, because
// lists show that photo with that variant's price.
export function findVariantByPhoto<T extends SelectableVariant>(
  variants: T[],
  photo: { optionValues: { optionTypeId: number; optionValueId: number }[] } | undefined,
): T | null {
  if (!photo?.optionValues.length) return null;
  return findVariantByFilter(
    variants,
    Object.fromEntries(
      photo.optionValues.map((o) => [o.optionTypeId, [o.optionValueId]]),
    ),
  );
}
