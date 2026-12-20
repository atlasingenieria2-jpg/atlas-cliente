// Server-only variables, validated at startup (skill env-config). Accessing one of
// these from the browser throws. Add each group ONLY when that integration is
// implemented: a required variable that is not set crashes `pnpm dev`.
import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

// Groups of the integrations of T5.1. Optional locally (sending is a safe no-op and rate
// limiting is off without them), but all or nothing: a half-configured group would send
// tests to the wrong inbox or turn the rate limit off silently. All required in Vercel
// Production: a missing one fails the build there (see createFinalSchema).
const GROUPS = {
  Resend: ["RESEND_API_KEY", "RESEND_FROM_EMAIL", "CONTACT_TO_EMAIL"],
  Upstash: ["UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN", "RATE_LIMIT_SECRET"],
} as const;

const httpsUrl = z.url({ protocol: /^https$/ });
// "address@domain.tld" or "Display name <address@domain.tld>"
const ADDRESS = String.raw`[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+`;
const SENDER = new RegExp(String.raw`^(?:${ADDRESS}|[^<>"]+ <${ADDRESS}>)$`);

export const env = createEnv({
  server: {
    // Set by Vercel (production | preview | development); absent locally.
    VERCEL_ENV: z.enum(["production", "preview", "development"]).optional(),

    // Resend (T5.1)
    RESEND_API_KEY: z.string().startsWith("re_").optional(),
    // e.g. "Atlas Ingeniería Estructural <formulario@send.atlasingenieria.co>"
    RESEND_FROM_EMAIL: z.string().trim().regex(SENDER, "Use address@domain or Name <address@domain>").optional(),
    // Inbox that receives the contact form (production: proyectos@atlasingenieria.co)
    CONTACT_TO_EMAIL: z.email().optional(),
    // Local only: public PNG of the logo. Unset: <NEXT_PUBLIC_BASE_URL>/email/logo.png
    EMAIL_LOGO_URL: httpsUrl.optional(),

    // Upstash Redis (T5.1): rate limit of the contact form
    UPSTASH_REDIS_REST_URL: httpsUrl.optional(),
    UPSTASH_REDIS_REST_TOKEN: z.string().min(1).optional(),
    // HMAC key for the identifiers stored in Redis (IPs, emails): a plain hash of an IP is
    // reversible by brute force. Random, at least 32 characters (openssl rand -base64 32)
    RATE_LIMIT_SECRET: z.string().min(32).optional(),

    // Sentry (T6.2): read only by withSentryConfig at build time, to upload the source maps.
    // Optional everywhere: without them the build only warns. The token belongs to the
    // developer's Sentry organization: set it only in Vercel, never share it
    SENTRY_ORG: z.string().min(1).optional(),
    SENTRY_PROJECT: z.string().min(1).optional(),
    SENTRY_AUTH_TOKEN: z.string().min(1).optional(),
  },

  // Set by Next.js itself (not in .env.example); declared here so the app never reads process.env directly.
  shared: {
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  },

  // Same output type; only adds the group requirements
  createFinalSchema: shape =>
    z.object(shape).superRefine((values, ctx) => {
      const production = values.VERCEL_ENV === "production";
      for (const [group, names] of Object.entries(GROUPS)) {
        const anySet = names.some(name => values[name] !== undefined);
        if (!production && !anySet) continue;
        for (const name of names) {
          if (values[name] !== undefined) continue;
          ctx.addIssue({
            code: "custom",
            path: [name],
            message: production
              ? "Required in production (VERCEL_ENV=production)"
              : `Required when any ${group} variable is set (set the whole group or none)`,
          });
        }
      }
    }),

  // Server variables can read process.env directly.
  experimental__runtimeEnv: process.env,

  // `FOO=` (empty) counts as missing instead of passing min(1) checks silently.
  emptyStringAsUndefined: true,

  // Escape hatch for CI steps that don't need real values (lint, Docker builds).
  // It also skips the group checks above: never set it in Vercel Production.
  skipValidation: !!process.env.SKIP_ENV_VALIDATION,
});
