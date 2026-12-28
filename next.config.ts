import { createHash } from "node:crypto";
import type { NextConfig } from "next";

// Next derives Server Action ids from this key and picks a random one unless it
// is set. A random key means a deploy breaks every form that is already open
// ("Failed to find Server Action"), so build it from a secret that stays put.
if (process.env.NEON_AUTH_COOKIE_SECRET) {
  process.env.NEXT_SERVER_ACTIONS_ENCRYPTION_KEY ??= createHash("sha256")
    .update(`server-actions:${process.env.NEON_AUTH_COOKIE_SECRET}`)
    .digest("base64");
}

const isDev = process.env.NODE_ENV !== "production";

const neonAuthOrigin = process.env.NEON_AUTH_BASE_URL
  ? new URL(process.env.NEON_AUTH_BASE_URL).origin
  : null;

const connectSrcExtra = [
  neonAuthOrigin,
  isDev ? "ws:" : null,
  isDev ? "wss:" : null,
  isDev ? "https://*.ngrok-free.app" : null,
  isDev ? "https://*.ngrok-free.dev" : null,
  isDev ? "https://*.ngrok.app" : null,
  isDev ? "https://*.ngrok.io" : null,
  isDev ? "wss://*.ngrok-free.app" : null,
  isDev ? "wss://*.ngrok-free.dev" : null,
]
  .filter(Boolean)
  .join(" ");

const contentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  "img-src 'self' data: blob: https://res.cloudinary.com https://lh3.googleusercontent.com",
  `connect-src 'self'${connectSrcExtra ? ` ${connectSrcExtra}` : ""}`,
  "font-src 'self' data:",
  "style-src 'self' 'unsafe-inline'",
  // 'unsafe-eval' is required at runtime (Neon Auth UI / Next chunks use eval);
  // removing it breaks the app in production.
  "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
  "object-src 'none'",
  isDev ? "" : "upgrade-insecure-requests",
]
  .filter(Boolean)
  .join("; ");

// @font-face lives inside the stylesheet, so the browser would only discover
// these after the CSS parses. A Link header starts them with the document, and
// preconnect opens the TLS handshake to Cloudinary before the first <img> tags.
const linkPreloadHeader = [
  "<https://res.cloudinary.com>; rel=preconnect; crossorigin",
  ...[
    "/fonts/gothic-a1-400-latin.woff2",
    "/fonts/gothic-a1-400-latin-ext.woff2",
    "/fonts/bebas-neue-400-latin.woff2",
  ].map((href) => `<${href}>; rel=preload; as=font; type="font/woff2"; crossorigin`),
].join(", ");

const nextConfig: NextConfig = {
  // AGENTS.md is ours: don't let `next dev` write into it.
  agentRules: false,
  experimental: { agentUpgrade: false },
  allowedDevOrigins: [
    "*.ngrok-free.app",
    "*.ngrok-free.dev",
    "*.ngrok.app",
    "*.ngrok.io",
    "*.ngrok.dev",
    "*.trycloudflare.com",
  ],
  async redirects() {
    return [
      // Older blog posts still store the .png cover that became a .webp.
      {
        source: "/backgroundcategorii.png",
        destination: "/backgroundcategorii.webp",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value: contentSecurityPolicy.replace(/\s{2,}/g, " ").trim(),
          },
          { key: "Link", value: linkPreloadHeader },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
      {
        source: "/:asset(hero1|hero2|hero3|backgroundcategorii|logo|logosecundar).webp",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/fonts/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
  images: {
    loader: "custom",
    loaderFile: "./src/lib/cloudinary-loader.ts",
    formats: ["image/avif", "image/webp"],
    deviceSizes: [480, 768, 1080, 1440],
    imageSizes: [96, 192, 320],
    minimumCacheTTL: 60 * 60 * 24 * 365,
    remotePatterns: [
      {
        hostname: "lh3.googleusercontent.com",
        protocol: "https",
      },
      {
        hostname: "res.cloudinary.com",
        protocol: "https",
      },
    ],
  },
  poweredByHeader: false,
  reactCompiler: false,
};

export default nextConfig;
