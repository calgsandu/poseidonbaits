import "dotenv/config";
import { neon } from "@neondatabase/serverless";

async function main() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
  const sql = neon(process.env.DATABASE_URL);

  console.log("⚠️  Dropping and recreating the public schema...");
  await sql`DROP SCHEMA IF EXISTS public CASCADE`;
  await sql`CREATE SCHEMA public`;
  await sql`GRANT ALL ON SCHEMA public TO PUBLIC`;

  console.log("⚠️  Dropping drizzle migration ledger...");
  await sql`DROP SCHEMA IF EXISTS drizzle CASCADE`;

  console.log("✅ Database reset. Run `pnpm db:migrate` and `pnpm db:seed` next.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
