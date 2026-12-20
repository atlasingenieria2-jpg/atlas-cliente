// Node.js runtime (T6.2). Loaded by register() in instrumentation.ts.
import * as Sentry from "@sentry/nextjs";
import { env } from "@/data/env/client";
import { TUNNEL_PATH, beforeBreadcrumb, beforeSend, dataCollection } from "@/services/sentry/sentryOptions";

// No DSN (local dev): don't init at all. Per Sentry's docs, `enabled: false` still adds the
// instrumentation overhead
if (env.NEXT_PUBLIC_SENTRY_DSN) {
  Sentry.init({
    // Same public DSN as the browser: the tunnel only forwards envelopes for the server's DSN
    dsn: env.NEXT_PUBLIC_SENTRY_DSN,
    // environment: not set. On Vercel, v11 uses VERCEL_TARGET_ENV (production / preview).
    // Errors only: no tracesSampleRate (see sentryOptions.ts)
    // The route src/app/sentry-tunnel/route.ts answers the browser's events (intercept: false), so
    // it works the same with next start and on Vercel, behind Deployment Protection. The path keeps
    // those requests out of the traces. Only envelopes for this same DSN are forwarded
    integrations: [Sentry.serveTunnelIntegration({ intercept: false, path: TUNNEL_PATH })],
    dataCollection,
    beforeSend,
    beforeBreadcrumb,
  });
}
