import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin",
          "/api",
          "/autentificare",
          "/callback",
          "/checkout",
          "/cont",
          "/cos",
          "/favorite",
          "/inregistrare",
          "/resetare-parola",
        ],
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
