import { sql, type SQL } from "drizzle-orm";

/**
 * Prices for product lists. Customers pay the variant's price, so lists can't
 * use `products.base_price` alone: it only counts for products without
 * variants, and for variants whose own price is 0 (same rule as getUnitPrice).
 *
 * `byPhoto` gives the price of what the main photo shows: when that photo
 * belongs to an option ("500 ml"), only the variants with that option count.
 * With option filters the list shows another photo, so only the variants that
 * fit the filters count. Otherwise all do, but sold-out ones are ignored while
 * another one is in stock.
 *
 * The names are written out because Drizzle drops the table name in
 * single-table selects, which would point `id` at the variant.
 */
export function listPrice({
  valueIdsByType = {},
  byPhoto = true,
}: {
  valueIdsByType?: Record<number, number[]>;
  byPhoto?: boolean;
} = {}) {
  const filters = Object.entries(valueIdsByType).filter(
    ([, valueIds]) => valueIds.length > 0,
  );
  const conds: SQL[] = [
    sql`pv.product_id = "products"."id"`,
    sql`pv.is_active`,
  ];
  for (const [typeId, valueIds] of filters) {
    conds.push(sql`EXISTS (
      SELECT 1 FROM product_variant_options pvo
      WHERE pvo.variant_id = pv.id
        AND pvo.option_type_id = ${Number(typeId)}
        AND pvo.option_value_id IN (${sql.join(
          valueIds.map((id) => sql`${id}`),
          sql`, `,
        )})
    )`);
  }

  // True when the variant has every option of the main photo. NULL when that
  // photo has no options, or there is no photo: not tied to a variant.
  const inPhoto =
    byPhoto && filters.length === 0
      ? sql`(
          SELECT bool_and(EXISTS (
            SELECT 1 FROM product_variant_options pvo
            WHERE pvo.variant_id = pv.id
              AND pvo.option_type_id = rule.option_type_id
              AND pvo.option_value_id = rule.option_value_id
          ))
          FROM product_image_option_values rule
          WHERE rule.image_id = (
            SELECT img.id FROM product_images img
            WHERE img.product_id = pv.product_id
            ORDER BY img.is_primary DESC, img.sort_order, img.id
            LIMIT 1
          )
        )`
      : sql`false`;

  const from = sql`FROM (
    SELECT
      NULLIF(CASE WHEN pv.price > 0 THEN pv.price ELSE "products"."base_price" END, 0) AS price,
      NULLIF(pv.compare_at_price, 0) AS compare_at_price,
      pv.stock > 0 AS in_stock,
      COALESCE(${inPhoto}, false) AS in_photo
    FROM product_variants pv
    WHERE ${sql.join(conds, sql` AND `)}
  ) v`;
  const pick = (fn: SQL) =>
    sql<string>`COALESCE((SELECT COALESCE(${fn} FILTER (WHERE v.in_photo), ${fn} FILTER (WHERE v.in_stock), ${fn}) ${from}), "products"."base_price")`;

  return {
    min: pick(sql`min(v.price)`),
    max: pick(sql`max(v.price)`),
    /** The old price that goes with `min`. */
    compareAt: sql<
      string | null
    >`COALESCE((SELECT v.compare_at_price ${from} ORDER BY v.in_photo DESC, v.in_stock DESC, v.price ASC NULLS LAST LIMIT 1), "products"."compare_at_price")`,
  };
}
