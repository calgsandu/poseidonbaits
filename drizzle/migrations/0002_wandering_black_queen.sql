-- Neon Auth current schema uses neon_auth.user as the source of truth.
-- This migration keeps public.users in place temporarily and introduces
-- application-level profile data plus foreign keys to neon_auth.user.

CREATE TABLE IF NOT EXISTS "user_profiles" (
  "user_id" uuid PRIMARY KEY NOT NULL,
  "role" "user_role" DEFAULT 'customer' NOT NULL,
  "phone" varchar(20),
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint

INSERT INTO "user_profiles" ("user_id", "role", "phone", "created_at", "updated_at")
SELECT
  nu."id",
  COALESCE(u."role", 'customer'::"user_role"),
  u."phone",
  COALESCE(u."created_at", now()),
  COALESCE(u."updated_at", now())
FROM "public"."users" u
INNER JOIN "neon_auth"."user" nu
  ON lower(nu."email") = lower(u."email")
ON CONFLICT ("user_id") DO UPDATE
SET
  "role" = EXCLUDED."role",
  "phone" = COALESCE(EXCLUDED."phone", "user_profiles"."phone"),
  "updated_at" = now();
--> statement-breakpoint

ALTER TABLE "addresses" DROP CONSTRAINT IF EXISTS "addresses_user_id_users_id_fk";
--> statement-breakpoint
ALTER TABLE "blog_posts" DROP CONSTRAINT IF EXISTS "blog_posts_author_id_users_id_fk";
--> statement-breakpoint
ALTER TABLE "order_status_history" DROP CONSTRAINT IF EXISTS "order_status_history_changed_by_users_id_fk";
--> statement-breakpoint
ALTER TABLE "orders" DROP CONSTRAINT IF EXISTS "orders_user_id_users_id_fk";
--> statement-breakpoint
ALTER TABLE "user_profiles" DROP CONSTRAINT IF EXISTS "user_profiles_user_id_neon_auth_user_id_fk";
--> statement-breakpoint
ALTER TABLE "user_profiles" DROP CONSTRAINT IF EXISTS "user_profiles_user_id_users_sync_id_fk";
--> statement-breakpoint
ALTER TABLE "addresses" DROP CONSTRAINT IF EXISTS "addresses_user_id_users_sync_id_fk";
--> statement-breakpoint
ALTER TABLE "blog_posts" DROP CONSTRAINT IF EXISTS "blog_posts_author_id_users_sync_id_fk";
--> statement-breakpoint
ALTER TABLE "order_status_history" DROP CONSTRAINT IF EXISTS "order_status_history_changed_by_users_sync_id_fk";
--> statement-breakpoint
ALTER TABLE "orders" DROP CONSTRAINT IF EXISTS "orders_user_id_users_sync_id_fk";
--> statement-breakpoint

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'user_profiles_user_id_neon_auth_user_id_fk'
  ) THEN
    ALTER TABLE "user_profiles"
      ADD CONSTRAINT "user_profiles_user_id_neon_auth_user_id_fk"
      FOREIGN KEY ("user_id") REFERENCES "neon_auth"."user"("id")
      ON DELETE CASCADE ON UPDATE NO ACTION;
  END IF;
END $$;
--> statement-breakpoint

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'addresses_user_id_neon_auth_user_id_fk'
  ) THEN
    ALTER TABLE "addresses"
      ADD CONSTRAINT "addresses_user_id_neon_auth_user_id_fk"
      FOREIGN KEY ("user_id") REFERENCES "neon_auth"."user"("id")
      ON DELETE CASCADE ON UPDATE NO ACTION;
  END IF;
END $$;
--> statement-breakpoint

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'blog_posts_author_id_neon_auth_user_id_fk'
  ) THEN
    ALTER TABLE "blog_posts"
      ADD CONSTRAINT "blog_posts_author_id_neon_auth_user_id_fk"
      FOREIGN KEY ("author_id") REFERENCES "neon_auth"."user"("id")
      ON DELETE SET NULL ON UPDATE NO ACTION;
  END IF;
END $$;
--> statement-breakpoint

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'order_status_history_changed_by_neon_auth_user_id_fk'
  ) THEN
    ALTER TABLE "order_status_history"
      ADD CONSTRAINT "order_status_history_changed_by_neon_auth_user_id_fk"
      FOREIGN KEY ("changed_by") REFERENCES "neon_auth"."user"("id")
      ON DELETE SET NULL ON UPDATE NO ACTION;
  END IF;
END $$;
--> statement-breakpoint

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'orders_user_id_neon_auth_user_id_fk'
  ) THEN
    ALTER TABLE "orders"
      ADD CONSTRAINT "orders_user_id_neon_auth_user_id_fk"
      FOREIGN KEY ("user_id") REFERENCES "neon_auth"."user"("id")
      ON DELETE SET NULL ON UPDATE NO ACTION;
  END IF;
END $$;
