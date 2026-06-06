import { auth } from "@/lib/auth/server";
import { rateLimitResponse, requireRateLimit } from "@/lib/rate-limit";

const authHandlers = auth.handler();

type AuthRouteContext = { params: Promise<{ path: string[] }> };

export async function GET(request: Request, context: AuthRouteContext) {
  const limit = await requireRateLimit("auth", { request });
  if (!limit.success) return rateLimitResponse(limit);
  return authHandlers.GET(request, context);
}

export async function POST(request: Request, context: AuthRouteContext) {
  const limit = await requireRateLimit("auth", { request });
  if (!limit.success) return rateLimitResponse(limit);
  return authHandlers.POST(request, context);
}
