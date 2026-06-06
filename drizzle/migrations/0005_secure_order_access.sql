CREATE EXTENSION IF NOT EXISTS "pgcrypto";

ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "public_access_token" varchar(128);

UPDATE "orders"
SET "public_access_token" = encode(gen_random_bytes(32), 'base64')
WHERE "public_access_token" IS NULL;

ALTER TABLE "orders" ALTER COLUMN "public_access_token" SET NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS "orders_public_access_token_unique"
ON "orders" ("public_access_token");
