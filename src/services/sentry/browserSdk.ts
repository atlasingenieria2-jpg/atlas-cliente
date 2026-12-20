// The browser SDK, in its own chunk: only lazyBrowserSentry.ts imports it, with import(), once the
// page is idle (T6.3). Never import it statically
import * as Sentry from "@sentry/nextjs";
import { TUNNEL_PATH, beforeBreadcrumb, beforeSend, dataCollection } from "./sentryOptions";

export function initBrowserSdk(dsn: string) {
  Sentry.init({
    dsn,
    // Errors only: no tracesSampleRate (see sentryOptions.ts)
    // Same-origin tunnel, so ad blockers don't drop the events
    tunnel: TUNNEL_PATH,
    dataCollection,
    beforeSend,
    beforeBreadcrumb,
  });
}

export const { captureException, captureMessage } = Sentry;
