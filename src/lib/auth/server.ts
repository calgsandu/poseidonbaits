import "server-only";

import { createNeonAuth } from "@neondatabase/auth/next/server";
import { headers } from "next/headers";

const baseUrl = process.env.NEON_AUTH_BASE_URL;
const cookieSecret = process.env.NEON_AUTH_COOKIE_SECRET;
const SESSION_DATA_CACHE_TTL_SECONDS = 60 * 60;
const NEON_AUTH_COOKIE_PREFIX = "__Secure-neon-auth";

if (!baseUrl) {
  throw new Error("NEON_AUTH_BASE_URL is not set.");
}

if (!cookieSecret) {
  throw new Error("NEON_AUTH_COOKIE_SECRET is not set.");
}

export const auth = createNeonAuth({
  baseUrl,
  cookies: {
    secret: cookieSecret,
    sessionDataTtl: SESSION_DATA_CACHE_TTL_SECONDS,
  },
});

export type AuthSession = NonNullable<
  Awaited<ReturnType<typeof auth.getSession>>["data"]
>;
type AuthSessionResult = Awaited<ReturnType<typeof auth.getSession>>;

function extractNeonAuthCookies(cookieHeader: string) {
  return cookieHeader
    .split(";")
    .map((part) => part.trim())
    .filter((part) => part.startsWith(NEON_AUTH_COOKIE_PREFIX))
    .join("; ");
}

function parseDateField(value: unknown) {
  return typeof value === "string" ? new Date(value) : value;
}

function normalizeSessionData(data: unknown): AuthSession | null {
  if (!data || typeof data !== "object") return null;
  const raw = data as {
    session?: Record<string, unknown> | null;
    user?: Record<string, unknown> | null;
  };
  if (!raw.session || !raw.user) return null;

  return {
    session: {
      ...raw.session,
      expiresAt: parseDateField(raw.session.expiresAt),
      createdAt: parseDateField(raw.session.createdAt),
      updatedAt: parseDateField(raw.session.updatedAt),
    },
    user: {
      ...raw.user,
      createdAt: parseDateField(raw.user.createdAt),
      updatedAt: parseDateField(raw.user.updatedAt),
    },
  } as AuthSession;
}

function isCookieMutationError(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  return message.includes("Cookies can only be modified");
}

async function getSessionFromSdkReadOnly(): Promise<AuthSessionResult> {
  return auth.getSession({
    query: { disableCookieCache: "true" },
  } as never);
}

export async function getSessionReadOnly() {
  try {
    return await getSessionFromSdkReadOnly();
  } catch (error) {
    if (!isCookieMutationError(error)) {
      console.error("[auth] getSessionReadOnly SDK failed", error);
    }
  }

  const headersList = await headers();
  const cookieHeader = headersList.get("cookie") ?? "";
  const neonCookies = extractNeonAuthCookies(cookieHeader);

  if (!neonCookies.includes("session_token")) {
    return { data: null, error: null };
  }

  try {
    const response = await fetch(`${baseUrl}/get-session`, {
      headers: {
        Cookie: neonCookies,
        Origin:
          headersList.get("origin") ||
          headersList.get("referer")?.split("/").slice(0, 3).join("/") ||
          "",
        "x-neon-auth-proxy": "nextjs",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(3000),
    });

    if (!response.ok) {
      return {
        data: null,
        error: {
          message: "Sesiunea nu a putut fi verificată.",
          status: response.status,
          statusText: response.statusText,
        },
      };
    }

    return {
      data: normalizeSessionData(await response.json()),
      error: null,
    };
  } catch (error) {
    console.error("[auth] getSessionReadOnly failed", error);
    return {
      data: null,
      error: {
        message: "Sesiunea nu a putut fi verificată.",
        status: 500,
        statusText: "Session verification failed",
      },
    };
  }
}
