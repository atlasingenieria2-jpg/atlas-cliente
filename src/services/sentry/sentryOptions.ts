// Options shared by the browser and Node.js SDKs (T6.2, skill sentry). Imported only by the init
// files (browserSdk.ts in the browser): the app reports through src/lib/reportError.ts (server)
// and src/lib/reportClientError.ts (browser).
// Errors only, no tracing (no tracesSampleRate): the task is error monitoring, the free plan's quota
// is shared with other clients, and the browser skips browserTracingIntegration. If tracing is
// turned on some day, scrub its spans with beforeSendSpan (beforeSendTransaction is ignored with
// the default span streaming, and goes away in v12): beforeSend only sees errors
import type { Breadcrumb, ErrorEvent, ExhaustiveDataCollection } from "@sentry/nextjs";

// The browser sends its events here, to the same origin, instead of *.sentry.io (which ad blockers
// cut). Served by src/app/sentry-tunnel/route.ts: outside any route group
export const TUNNEL_PATH = "/sentry-tunnel";

// Header terms that identify a visitor without being credentials (Sentry's docs). Matched as
// case-insensitive substrings of the header name
const IDENTIFYING_TERMS = ["forwarded", "-ip", "remote-", "via", "-user"];

// Request headers that carry full URLs (with their query params) or the router state (with the
// page's search params): they would bypass the query param allowlist. `referer` also covers the
// browser's document.referrer, which can be another site's URL
const URL_HEADERS = ["referer", "next-router-state-tree", "next-url"];

// Query params that never carry personal data. The site has no params of its own: campaign tags
// and the version of the Open Graph image URLs (?v=). Anything else is sent as [Filtered]
const SAFE_QUERY_PARAMS = ["utm_source", "utm_medium", "utm_campaign", "v"];

// v11 collects EVERYTHING when dataCollection is unset, including the request body of server
// actions (the contact form: name, email, phone, message), cookies and the IP. This is the v10
// baseline from Sentry's v10 -> v11 migration guide, plus stackFrameVariables off (the locals of
// the action frames hold the form data), an allowlist for query params and the URL headers.
// ExhaustiveDataCollection: a category added by a future SDK version (collected by default)
// breaks the build until it is decided here
export const dataCollection = {
  userInfo: false,
  cookies: false,
  httpHeaders: {
    request: { deny: [...IDENTIFYING_TERMS, ...URL_HEADERS] },
    response: { deny: IDENTIFYING_TERMS },
  },
  httpBodies: [],
  urlQueryParams: { allow: SAFE_QUERY_PARAMS },
  genAI: { inputs: false, outputs: false },
  mcp: { inputs: false, outputs: false },
  databaseQueryData: false,
  queues: false,
  graphQL: { document: false, variables: false },
  stackFrameVariables: false,
  // Lines of the site's own source around each frame (the SDK default): code, not visitor data
  frameContextLines: 5,
} satisfies ExhaustiveDataCollection;

const FILTERED = "[Filtered]";

// urlQueryParams covers the URLs the SDK collects itself; the event's request URL and the
// breadcrumbs (navigation, fetch) are scrubbed here to the same allowlist
function scrubUrl(url: unknown) {
  if (typeof url !== "string" || !url.includes("?")) return url;
  try {
    const parsed = new URL(url, "http://relative.invalid");
    for (const key of [...parsed.searchParams.keys()]) {
      if (!SAFE_QUERY_PARAMS.includes(key)) parsed.searchParams.set(key, FILTERED);
    }
    const isAbsolute = /^[a-z][a-z\d+.-]*:/i.test(url);
    const scrubbed = isAbsolute ? parsed.href : `${parsed.pathname}${parsed.search}${parsed.hash}`;
    // URLSearchParams encodes the brackets: keep the marker readable in Sentry
    return scrubbed.replaceAll(encodeURIComponent(FILTERED), FILTERED);
  } catch {
    return url.split("?")[0];
  }
}

// Same cap as sanitizeError (src/lib/sanitizeError.ts): a long error message is usually an API echoing the
// request it got. Errors reach Sentry raw (onRequestError, global handlers), so it applies here
const MAX_MESSAGE_LENGTH = 500;

export function beforeSend(event: ErrorEvent): ErrorEvent {
  // Also covers chained `cause` errors, sent as extra exception values
  for (const exception of event.exception?.values ?? []) {
    if (exception.value) exception.value = exception.value.slice(0, MAX_MESSAGE_LENGTH);
  }
  if (event.message) event.message = event.message.slice(0, MAX_MESSAGE_LENGTH);
  if (event.request) {
    event.request.url = scrubUrl(event.request.url) as string | undefined;
    delete event.request.query_string;
  }
  return event;
}

export function beforeBreadcrumb(breadcrumb: Breadcrumb): Breadcrumb {
  // Console breadcrumbs keep the raw arguments in `data`; the message is the logged text, which
  // reportError already sanitizes
  if (breadcrumb.category === "console") delete breadcrumb.data;
  // Navigation (from/to) and fetch/xhr (url) breadcrumbs
  if (breadcrumb.data) {
    for (const field of ["from", "to", "url"]) {
      if (field in breadcrumb.data) breadcrumb.data[field] = scrubUrl(breadcrumb.data[field]);
    }
  }
  return breadcrumb;
}
