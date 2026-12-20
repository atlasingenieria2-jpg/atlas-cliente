// The browser's Sentry DSN, for src/instrumentation-client.ts only (T6.3). Read straight from
// process.env (Next.js inlines NEXT_PUBLIC_* written literally) instead of through ./client:
// that would put Zod and createEnv (~31 KB gzip) in the bundle of every page. It is still
// validated, at build time, by next.config.ts (which imports ./client). An empty value is
// undefined, as with emptyStringAsUndefined in ./client
export const sentryDsn = process.env.NEXT_PUBLIC_SENTRY_DSN || undefined;
