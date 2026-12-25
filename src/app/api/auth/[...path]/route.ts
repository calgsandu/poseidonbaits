import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { rateLimitResponse, requireRateLimit } from "@/lib/rate-limit";

const authHandlers = auth.handler();

type AuthRouteContext = { params: Promise<{ path: string[] }> };

// What the browser calls directly. Passwords go through the server actions,
// which limit guesses per account; leaving them open here would skip that.
const ALLOWED_POSTS = new Set(["sign-in/social", "sign-out", "update-user"]);

export async function GET(request: Request, context: AuthRouteContext) {
  const path = (await context.params).path.join("/");
  const limit = await requireRateLimit(
    path === "get-session" ? "session" : "auth",
    { request },
  );
  if (!limit.success) return rateLimitResponse(limit);
  return authHandlers.GET(request, context);
}

export async function POST(request: Request, context: AuthRouteContext) {
  const path = (await context.params).path.join("/");
  if (!ALLOWED_POSTS.has(path)) {
    return NextResponse.json({ message: "Not found" }, { status: 404 });
  }
  const limit = await requireRateLimit("auth", { request });
  if (!limit.success) return rateLimitResponse(limit);
  return authHandlers.POST(request, context);
}
