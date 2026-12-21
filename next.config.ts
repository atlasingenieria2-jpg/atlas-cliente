import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs/config"; // v11 entry point (not "@sentry/nextjs")
import "./src/data/env/client"; // validates client variables at build time (fail fast)
import { env as serverEnv } from "./src/data/env/server"; // also validates server variables at build time

// Security headers for every route. HSTS: check what Vercel already sends before adding it (T6.5)
const SECURITY_HEADERS = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // A page this site opens (or that opens it) gets no handle on its window. No
  // Cross-Origin-Resource-Policy: emails sent before 2026-12-20 load their logo (/email/logo.png)
  // from here (newer ones carry it inline)
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  // No browsing-topics: Chrome no longer recognizes it and warns in the console (T6.4)
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

// Content Security Policy without nonces (T6.4, guide "content-security-policy" of Next): a nonce
// would make every page dynamic (no prerender, PPR or CDN cache). Every origin the browser talks to
// is the site itself: Resend and Upstash are called only from the server, Sentry events go through
// /sentry-tunnel (T6.2), Vercel Web Analytics is served from /_vercel/insights, the hero models and
// the office maps are fetched from /api, and the fonts and images are local.
// 'unsafe-inline' in script-src: Next's inline bootstrap scripts carry no nonce.
// 'unsafe-eval' only in `next dev` (React's debugging). The Vercel Toolbar of the previews is
// allowed only there (vercel.com/docs/vercel-toolbar/managing-toolbar)
function contentSecurityPolicy() {
  const dev = process.env.NODE_ENV === "development";
  const toolbar = serverEnv.VERCEL_ENV === "preview";
  const live = toolbar ? " https://vercel.live" : "";
  const directives = [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}${live}`,
    `style-src 'self' 'unsafe-inline'${live}`,
    `img-src 'self' blob: data:${toolbar ? " https://vercel.live https://vercel.com" : ""}`,
    `font-src 'self'${toolbar ? " https://vercel.live https://assets.vercel.com" : ""}`,
    `connect-src 'self'${toolbar ? " https://vercel.live wss://ws-us3.pusher.com" : ""}`,
    `frame-src ${toolbar ? "https://vercel.live" : "'none'"}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    // Not in `next dev`: it would push localhost subresources to https
    ...(dev ? [] : ["upgrade-insecure-requests"]),
  ];
  return directives.join("; ");
}

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:path*", headers: SECURITY_HEADERS },
      // Every route but the portfolio PDF: Chrome's PDF viewer counts as a plugin, and
      // object-src 'none' on the PDF's own response would block it
      {
        source: "/((?!portafolio-atlas\\.pdf$).*)",
        headers: [{ key: "Content-Security-Policy", value: contentSecurityPolicy() }],
      },
    ];
  },
  images: {
    // AVIF first: ~15–25% lighter than WebP for the portfolio photos.
    // All images are local (src/assets), so no remotePatterns.
    formats: ["image/avif", "image/webp"],
  },
  cacheComponents: true,
  // The Open Graph images (T6.1) read the fonts and the covers from src/assets with fs. They are
  // prerendered at build, but a regeneration (cacheLife "max") runs in the function: make sure
  // the files travel with it
  outputFileTracingIncludes: {
    "/opengraph-image": ["./src/assets/fonts/*.ttf"],
    "/og/proyectos/\\[slug\\]": ["./src/assets/fonts/*.ttf", "./src/assets/projects/*/cover.webp"],
  },
  // Off, as in Arkipedia: with it, the first request to a param not in
  // generateStaticParams (/proyectos/no-existe) got the static fallback shell with a
  // 200 before the page could call notFound() (a soft 404 for Google).
  // Re-test on a future Next.js version before turning it on.
  partialPrefetching: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

// Sentry (T6.2, skill sentry). Without SENTRY_AUTH_TOKEN the build only warns that it won't
// upload source maps; without NEXT_PUBLIC_SENTRY_DSN the SDK is never initialized
export default withSentryConfig(nextConfig, {
  org: serverEnv.SENTRY_ORG,
  project: serverEnv.SENTRY_PROJECT,
  // Source maps upload. Secret of the developer's organization: only in Vercel
  authToken: serverEnv.SENTRY_AUTH_TOKEN,
  // Only print the upload logs in CI (Vercel sets CI)
  silent: !process.env.CI,
  // Upload more client source maps for readable stack traces (slower build)
  widenClientFileUpload: true,
  // The build plugin reports its own usage to Sentry by default: off
  telemetry: false,
  // No tunnelRoute: deprecated since 11.13. The tunnel is set in the SDK inits (browser `tunnel`,
  // server serveTunnelIntegration) and served by src/app/sentry-tunnel/route.ts.
  // No webpack.* options: they have no effect with Turbopack
});
