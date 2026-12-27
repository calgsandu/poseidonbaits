import { sql, type SQL } from "drizzle-orm";

/**
 * Prices for product lists. Customers pay the variant's price, so lists can't
 * use `products.base_price` alone: it only counts for products without
 * variants, and for variants whose own price is 0 (same rule as getUnitPrice).
 *
 * Sold-out variants are ignored while another one is in stock. With option
 * filters, only the variants that fit them count.
 *
 * The names are written out because Drizzle drops the table name in
 * single-table selects, which would point `id` at the variant.
 */
export function listPrice(valueIdsByType: Record<number, number[]> = {}) {
  const own = sql`NULLIF(CASE WHEN pv.price > 0 THEN pv.price ELSE "products"."base_price" END, 0)`;
  const conds: SQL[] = [
    sql`pv.product_id = "products"."id"`,
    sql`pv.is_active`,
  ];
  for (const [typeId, valueIds] of Object.entries(valueIdsByType)) {
    if (valueIds.length === 0) continue;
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
  const from = sql`FROM product_variants pv WHERE ${sql.join(conds, sql` AND `)}`;

  return {
    min: sql<string>`COALESCE((SELECT COALESCE(min(${own}) FILTER (WHERE pv.stock > 0), min(${own})) ${from}), "products"."base_price")`,
    max: sql<string>`COALESCE((SELECT COALESCE(max(${own}) FILTER (WHERE pv.stock > 0), max(${own})) ${from}), "products"."base_price")`,
    /** The old price that goes with `min`. */
    compareAt: sql<
      string | null
    >`COALESCE((SELECT pv.compare_at_price ${from} ORDER BY (pv.stock > 0) DESC, ${own} ASC NULLS LAST LIMIT 1), "products"."compare_at_price")`,
  };
}
