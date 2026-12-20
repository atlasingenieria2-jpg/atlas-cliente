// Public variables (NEXT_PUBLIC_*), safe to read in the browser (skill env-config).
// NEVER put a secret here: everything in this file ends up in the JS bundle.
import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
  client: {
    // Base: canonical origin, no trailing slash (http://localhost:3000 locally)
    NEXT_PUBLIC_BASE_URL: z.url({ protocol: /^https?$/ }),
    // Sentry (T6.2): public by design (it only allows sending events). Unset, Sentry is not
    // initialized at all (leave it empty in .env.local unless testing Sentry on purpose)
    NEXT_PUBLIC_SENTRY_DSN: z.url({ protocol: /^https$/ }).optional(),
  },

  // Client variables MUST be listed one by one: Next.js only inlines
  // `process.env.NEXT_PUBLIC_X` when written literally.
  experimental__runtimeEnv: {
    NEXT_PUBLIC_BASE_URL: process.env.NEXT_PUBLIC_BASE_URL,
    NEXT_PUBLIC_SENTRY_DSN: process.env.NEXT_PUBLIC_SENTRY_DSN,
  },

  emptyStringAsUndefined: true,
  skipValidation: !!process.env.SKIP_ENV_VALIDATION,
});
