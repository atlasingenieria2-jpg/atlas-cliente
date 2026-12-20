import { z } from "zod";

// The CSP has no 'unsafe-eval' (next.config.ts, T6.4). Without jitless, Zod probes `new Function`
// when it builds its first object schema, and the browser reports the probe as a CSP violation
// even though Zod catches it. Import this module FIRST wherever Zod may reach the browser (the
// contact form's schema, and projectSchema, the content module a client component would most
// likely import): imports run in order, and any schema built before it would probe
export const zodJitless = z.config({ jitless: true });
