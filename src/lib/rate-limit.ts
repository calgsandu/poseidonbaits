import "server-only";

import { createHash } from "crypto";
import { sql } from "drizzle-orm";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { rateLimits } from "@/lib/db/schema";

export type RateLimitBucket =
  | "auth"
  | "session"
  | "signIn"
  | "emailTo"
  | "checkout"
  | "checkoutHourly"
  | "adminUpload"
  | "adminExport"
  | "adminWrite"
  | "accountWrite"
  | "cartSync"
  | "wishlistSync";

type RateLimitConfig = {
  limit: number;
  windowSeconds: number;
};

type RateLimitOk = {
  success: true;
  limit: number;
  remaining: number;
  reset: number;
};

type RateLimitBlocked = {
  success: false;
  limit: number;
  remaining: number;
  reset: number;
  retryAfter: number;
  status: 429 | 503;
  message: string;
};

export type RateLimitResult = RateLimitOk | RateLimitBlocked;

const RATE_LIMITS: Record<RateLimitBucket, RateLimitConfig> = {
  auth: { limit: 30, windowSeconds: 60 },
  // Every page load reads the session, and phones share an address.
  session: { limit: 240, windowSeconds: 60 },
  // Password guesses for one account from one address.
  signIn: { limit: 10, windowSeconds: 15 * 60 },
  // Emails a visitor can make us send to one address.
  emailTo: { limit: 5, windowSeconds: 60 * 60 },
  checkout: { limit: 8, windowSeconds: 60 },
  checkoutHourly: { limit: 40, windowSeconds: 60 * 60 },
  adminUpload: { limit: 20, windowSeconds: 60 },
  adminExport: { limit: 5, windowSeconds: 60 },
  adminWrite: { limit: 60, windowSeconds: 60 },
  accountWrite: { limit: 20, windowSeconds: 60 },
  cartSync: { limit: 60, windowSeconds: 60 },
  wishlistSync: { limit: 60, windowSeconds: 60 },
};

type RateLimitOptions = {
  request?: Request;
  identifier?: string;
  /** Count `identifier` separately for each address. */
  perIp?: boolean;
};

type RateLimitRow = {
  count: number | string;
  reset_at: Date | string;
};

function readIp(headersList: Headers) {
  const forwardedFor = headersList.get("x-forwarded-for");
  const forwardedIp = forwardedFor?.split(",")[0]?.trim();
  return (
    forwardedIp ||
    headersList.get("x-real-ip") ||
    headersList.get("cf-connecting-ip") ||
    "unknown"
  );
}

async function getIdentifier({ request, identifier, perIp }: RateLimitOptions) {
  if (identifier && !perIp) return identifier;
  const ip = `ip:${readIp(request ? request.headers : await headers())}`;
  return identifier ? `${ip}|${identifier}` : ip;
}

function hashIdentifier(bucket: RateLimitBucket, identifier: string) {
  const env = process.env.VERCEL_ENV ?? process.env.NODE_ENV ?? "local";
  const hash = createHash("sha256").update(identifier).digest("hex");
  return `${env}:${bucket}:${hash}`;
}

function secondsUntil(reset: number) {
  return Math.max(1, Math.ceil((reset - Date.now()) / 1000));
}

function firstRow(result: unknown) {
  const withRows = result as { rows?: RateLimitRow[] };
  if (Array.isArray(withRows.rows)) return withRows.rows[0] ?? null;
  if (Array.isArray(result)) return (result[0] as RateLimitRow | undefined) ?? null;
  return null;
}

async function cleanupExpiredRows() {
  if (Math.random() >= 0.005) return;
  await db.execute(sql`
    DELETE FROM ${rateLimits}
    WHERE ${rateLimits.resetAt} < now() - interval '1 day'
  `);
}

export async function requireRateLimit(
  bucket: RateLimitBucket,
  options: RateLimitOptions = {},
): Promise<RateLimitResult> {
  const config = RATE_LIMITS[bucket];
  const identifier = await getIdentifier(options);
  const key = hashIdentifier(bucket, identifier);
  const resetAt = new Date(Date.now() + config.windowSeconds * 1000);

  try {
    const result = await db.execute(sql`
      INSERT INTO ${rateLimits} ("key", "bucket", "count", "reset_at", "updated_at")
      VALUES (${key}, ${bucket}, 1, ${resetAt}, now())
      ON CONFLICT ("key") DO UPDATE
      SET
        "count" = CASE
          WHEN ${rateLimits.resetAt} <= now() THEN 1
          ELSE ${rateLimits.count} + 1
        END,
        "reset_at" = CASE
          WHEN ${rateLimits.resetAt} <= now() THEN ${resetAt}
          ELSE ${rateLimits.resetAt}
        END,
        "updated_at" = now()
      RETURNING "count" as count, "reset_at" as reset_at
    `);

    await cleanupExpiredRows();

    const row = firstRow(result);
    if (!row) {
      throw new Error("Rate limit query returned no row.");
    }

    const count = Number(row.count);
    const reset = new Date(row.reset_at).getTime();
    const remaining = Math.max(0, config.limit - count);

    if (count <= config.limit) {
      return {
        success: true,
        limit: config.limit,
        remaining,
        reset,
      };
    }

    return {
      success: false,
      limit: config.limit,
      remaining: 0,
      reset,
      retryAfter: secondsUntil(reset),
      status: 429,
      message: "Prea multe încercări. Așteaptă puțin și încearcă din nou.",
    };
  } catch (error) {
    console.error("[rate-limit] failed", error);

    if (process.env.NODE_ENV !== "production") {
      return {
        success: true,
        limit: config.limit,
        remaining: config.limit,
        reset: Date.now() + config.windowSeconds * 1000,
      };
    }

    return {
      success: false,
      limit: config.limit,
      remaining: 0,
      reset: Date.now() + 60_000,
      retryAfter: 60,
      status: 503,
      message: "Nu putem verifica limita de requesturi. Încearcă din nou.",
    };
  }
}

export function rateLimitHeaders(result: RateLimitResult) {
  const headersMap = new Headers();
  headersMap.set("X-RateLimit-Limit", String(result.limit));
  headersMap.set("X-RateLimit-Remaining", String(result.remaining));
  headersMap.set("X-RateLimit-Reset", String(result.reset));
  if (!result.success) {
    headersMap.set("Retry-After", String(result.retryAfter));
  }
  return headersMap;
}

export function rateLimitResponse(result: RateLimitBlocked) {
  return NextResponse.json(
    { message: result.message },
    {
      status: result.status,
      headers: rateLimitHeaders(result),
    },
  );
}
