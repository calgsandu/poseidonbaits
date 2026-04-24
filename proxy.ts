import { auth } from "./src/lib/auth/server";

export default auth.middleware({
  loginUrl: "/autentificare",
});

export const config = {
  matcher: ["/admin/:path*", "/cont/:path*"],
};
