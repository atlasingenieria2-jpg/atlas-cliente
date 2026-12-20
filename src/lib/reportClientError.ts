// Browser counterpart of reportError (server): for errors the app catches itself in the
// browser (error boundaries). Same contract: NEVER pass personal data in `context`.
// Sentry loads lazily (T6.3): until it does, the report waits in a short queue
import { captureBrowserError } from "@/services/sentry/lazyBrowserSentry";
import { sanitizeError } from "./sanitizeError";

export function reportClientError(message: string, context?: Record<string, unknown>, error?: unknown) {
  console.error(message, { ...context, error: sanitizeError(error) });
  captureBrowserError(message, context, error);
}
