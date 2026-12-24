import { neon, Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { drizzle as drizzlePool } from "drizzle-orm/neon-serverless";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is not set");
}

const sql = neon(connectionString);
export const db = drizzle(sql, { schema });
export { schema };

const connectPool = (pool: Pool) => drizzlePool(pool, { schema });
type Transaction = Parameters<
  Parameters<ReturnType<typeof connectPool>["transaction"]>[0]
>[0];

/**
 * Interactive transaction. `db.transaction` always throws, because the HTTP
 * driver has none, so this opens a WebSocket connection just for the call.
 */
export async function withTransaction<T>(
  run: (tx: Transaction) => Promise<T>,
): Promise<T> {
  const pool = new Pool({ connectionString });
  try {
    return await connectPool(pool).transaction(run);
  } finally {
    await pool.end();
  }
}
