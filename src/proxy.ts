import { NextResponse, type NextRequest } from "next/server";

// Must live in src/, next to app/: Next ignores a proxy file anywhere else.
// Only turns away visitors with no session cookie. The real check of session
// and role is requireAdmin()/requireAuth() in every page, action and route.
export default function proxy(request: NextRequest) {
  const hasSession = request.cookies
    .getAll()
    .some(
      ({ name }) =>
        name.startsWith("__Secure-neon-auth") && name.includes("session_token"),
    );
  if (hasSession) return NextResponse.next();
  return NextResponse.redirect(new URL("/autentificare", request.url));
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*", "/cont/:path*"],
};
