import { and, eq, sql } from "drizzle-orm";
import { productImages, productVariants, products } from "@/lib/db/schema";

/** From this many pieces down, a variant shows up as running out. */
export const LOW_STOCK = 5;

/** Same rule as getUnitPrice(): the variant's own price, or the base price. */
const variantPrice = sql`case when ${productVariants.price} > 0 then ${productVariants.price} else ${products.basePrice} end`;
const activeVariants = sql`from ${productVariants} where ${productVariants.productId} = ${products.id} and ${productVariants.isActive}`;

export const lowestPrice = sql<string>`coalesce((select min(${variantPrice}) ${activeVariants}), ${products.basePrice})`;
export const highestPrice = sql<string>`coalesce((select max(${variantPrice}) ${activeVariants}), ${products.basePrice})`;
/** Null for products sold without variants: their stock is not counted. */
export const totalStock = sql<string | null>`(select sum(${productVariants.stock}) ${activeVariants})`;

/** Products on sale that need a hand. The keys are the ?status= of the list. */
export const ATTENTION = {
  "fara-pret": and(eq(products.isActive, true), sql`${lowestPrice} <= 0`)!,
  "fara-poza": and(
    eq(products.isActive, true),
    sql`not exists (select 1 from ${productImages} where ${productImages.productId} = ${products.id})`,
  )!,
  "stoc-mic": and(
    eq(products.isActive, true),
    sql`exists (select 1 ${activeVariants} and ${productVariants.stock} <= ${LOW_STOCK})`,
  )!,
};
