// Browser Sentry (T6.2), loaded by Next.js before the app code. Since T6.3 this file does not
// import the SDK: it only starts lazyBrowserSentry, which catches early errors right away and
// loads the SDK (~77 KB gzip) in its own chunk once the page is idle, off the LCP's critical path.
// No onRouterTransitionStart export: it only creates navigation spans, and there is no tracing.
// No Session Replay (~40 KB gzip on every page, and it records what the visitor types)
import { sentryDsn } from "@/data/env/sentryDsn";
import { startBrowserSentry } from "@/services/sentry/lazyBrowserSentry";

if (sentryDsn) startBrowserSentry(sentryDsn);
