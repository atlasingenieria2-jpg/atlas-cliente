// Next.js instrumentation (T6.2). It must sit next to src/app: production builds ignore it elsewhere
import * as Sentry from "@sentry/nextjs";

export async function register() {
  // NEXT_RUNTIME is set by Next.js per runtime: the one allowed direct process.env read
  if (process.env.NEXT_RUNTIME === "nodejs") {
    await import("./sentry.server.config");
  }
  // No edge branch: there is no proxy.ts and no route declares runtime = "edge". If one is added,
  // create sentry.edge.config.ts and import it when NEXT_RUNTIME === "edge"
}

// Errors thrown in Server Components, route handlers and server actions
export const onRequestError = Sentry.captureRequestError;
