// Lazy browser Sentry (T6.3). The SDK weighs ~77 KB gzip and, loaded with the page, competed with
// the LCP image of /proyectos and the project detail (Lighthouse mobile: +0,6–0,8 s). It now loads
// in its own chunk once the page has loaded and is idle. Errors from before that are not lost:
// - uncaught errors and rejections are caught by early window listeners (instrumentation-client
//   runs before the app code), as Sentry's global handlers would;
// - errors the app reports itself (error boundaries, reportClientError) wait here too.
// All of them are sent, in order, as soon as the SDK is up; from then on its own handlers take over.
// This file must never import @sentry/nextjs: only browserSdk.ts does, through import()
import { sanitizeError } from "@/lib/sanitizeError";

type BrowserSdk = typeof import("./browserSdk");

type Pending =
  | { kind: "report"; message: string; context?: Record<string, unknown>; error: unknown }
  | { kind: "uncaught"; handler: "onerror" | "onunhandledrejection"; error: unknown };

// A page that throws in a loop before the SDK arrives should not hold (or later send) hundreds
const MAX_PENDING = 20;
// Idle callback deadline: on a busy page, load it anyway after this long
const IDLE_TIMEOUT_MS = 4000;
// Counted from the start, for a page whose `load` never comes (a hanging image or font)
const LOAD_DEADLINE_MS = 10_000;

let enabled = false;
let sdk: BrowserSdk | null = null;
const pending: Pending[] = [];

function enqueue(item: Pending) {
  if (pending.length < MAX_PENDING) pending.push(item);
}

function send(target: BrowserSdk, item: Pending) {
  if (item.kind === "uncaught") {
    // Marked as Sentry's own global handlers mark them: unhandled
    target.captureException(item.error, {
      mechanism: { type: `auto.browser.global_handlers.${item.handler}`, handled: false },
    });
    return;
  }
  // Same shape as reportError (server)
  const extra = { report: item.message, ...item.context };
  if (item.error instanceof Error) {
    target.captureException(item.error, { captureContext: { extra } });
  } else {
    target.captureMessage(item.message, { level: "error", extra: { ...extra, thrown: sanitizeError(item.error) } });
  }
}

function onError(event: ErrorEvent) {
  // "Script error." from a cross-origin script carries nothing to report
  if (event.error == null) return;
  enqueue({ kind: "uncaught", handler: "onerror", error: event.error });
}

function onUnhandledRejection(event: PromiseRejectionEvent) {
  enqueue({ kind: "uncaught", handler: "onunhandledrejection", error: event.reason });
}

function removeEarlyListeners() {
  window.removeEventListener("error", onError);
  window.removeEventListener("unhandledrejection", onUnhandledRejection);
}

// Set once the import starts: the idle callback, the deadline and leaving the page race to it
let loading = false;

async function load(dsn: string) {
  if (loading) return;
  loading = true;
  try {
    const loaded = await import("./browserSdk");
    // Init installs the SDK's own global handlers: from here on they report uncaught errors
    removeEarlyListeners();
    loaded.initBrowserSdk(dsn);
    sdk = loaded;
    for (const item of pending.splice(0)) send(loaded, item);
  } catch {
    // The chunk did not load (offline, blocked): nothing to report to, so stop collecting
    enabled = false;
    removeEarlyListeners();
    pending.length = 0;
  }
}

function whenIdleAfterLoad(callback: () => void) {
  const schedule = () => {
    // No requestIdleCallback in Safari
    if ("requestIdleCallback" in window) window.requestIdleCallback(callback, { timeout: IDLE_TIMEOUT_MS });
    else setTimeout(callback, 1);
  };
  if (document.readyState === "complete") schedule();
  else window.addEventListener("load", schedule, { once: true });
}

/** Called once, by instrumentation-client.ts, only when there is a DSN */
export function startBrowserSentry(dsn: string) {
  if (enabled) return;
  enabled = true;
  window.addEventListener("error", onError);
  window.addEventListener("unhandledrejection", onUnhandledRejection);
  whenIdleAfterLoad(() => void load(dsn));
  // A resource that hangs can hold `load` back for long: load it anyway after this long
  setTimeout(() => void load(dsn), LOAD_DEADLINE_MS);
  // A broken page is the one visitors leave early: with errors waiting, try to send them on the
  // way out. Best effort: the page may be gone before the chunk arrives
  const onLeave = () => {
    if (pending.length > 0) void load(dsn);
  };
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") onLeave();
  });
  window.addEventListener("pagehide", onLeave);
}

/** Errors the app catches itself in the browser (reportClientError). A no-op without a DSN */
export function captureBrowserError(message: string, context: Record<string, unknown> | undefined, error: unknown) {
  if (!enabled) return;
  const item: Pending = { kind: "report", message, context, error };
  if (sdk) send(sdk, item);
  else enqueue(item);
}
