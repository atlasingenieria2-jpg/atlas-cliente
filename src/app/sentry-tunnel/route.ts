// Sentry tunnel (T6.2): the browser sends its events here (`tunnel` in instrumentation-client.ts)
// instead of *.sentry.io, which ad blockers cut. It forwards only the envelope, not the request
// headers (cookies), and only for the server SDK's DSN (other DSNs get a 403). Being a route of the
// app, it also works behind Vercel Deployment Protection. Outside any route group; the path is
// TUNNEL_PATH (sentryOptions.ts)
export { POST } from "@sentry/nextjs/tunnel";
