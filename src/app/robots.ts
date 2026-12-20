import type { MetadataRoute } from "next";
import { env } from "@/data/env/server";
import { absoluteUrl } from "@/features/seo/jsonLd";

// robots.txt (T6.1). Only the production deployment is open to crawlers: previews and local builds
// would compete with the real site in the results. /dev/* (404 in production), /api/* and the
// Sentry tunnel (POST only, T6.2) stay out
export default function robots(): MetadataRoute.Robots {
  if (env.VERCEL_ENV !== "production") {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/dev/", "/api/", "/sentry-tunnel"] },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
