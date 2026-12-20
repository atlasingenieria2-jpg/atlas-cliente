// Entry point for unexpected errors on the server (actions, services, route handlers), and,
// with reportClientError (browser), the only app file that reports to Sentry (T6.2, skill
// sentry). Expected failures (validation, rate limit) are not errors: don't report them.
// NEVER pass personal data (names, phones, emails, contact messages), full payloads
// or secrets in `context`.
// Server only: a static import of @sentry/nextjs in the browser would put the whole SDK
// (~77 KB gzip) in every page, which loads it lazily instead (T6.3, lazyBrowserSentry.ts)
import "server-only";
import * as Sentry from "@sentry/nextjs";
import { sanitizeError } from "./sanitizeError";

export function reportError(message: string, context?: Record<string, unknown>, error?: unknown) {
  console.error(message, { ...context, error: sanitizeError(error) });

  // No-ops when Sentry isn't initialized (no DSN). The raw Error keeps the real stack and the
  // grouping; dataCollection (sentryOptions.ts) keeps bodies, cookies, IP and locals out
  const extra = { report: message, ...context };
  if (error instanceof Error) {
    Sentry.captureException(error, { extra });
  } else {
    // No Error object (or a thrown non-Error value): report the message itself
    Sentry.captureMessage(message, { level: "error", extra: { ...extra, thrown: sanitizeError(error) } });
  }
}
