// Rate limits of the public actions (skill upstash-ratelimit). Today: the contact form.
import "server-only";
import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { Ratelimit } from "@upstash/ratelimit";
import { after } from "next/server";
import { env } from "@/data/env/server";
import { getClientIp } from "@/lib/getClientIp";
import { reportError } from "@/lib/reportError";
import { isRedisPaused, pauseRedis, redis, REDIS_TIMEOUT_MS } from "./redis";

type Window = `${number} ${"s" | "m" | "h" | "d"}`;
type RateLimitConfig = { requests: number; window: Window };

// Single source of truth: one entry per protected action. The name says what it
// protects and the numbers are the config itself (no comments that can drift).
// Two layers: per IP (mobile carriers and offices share one IP), then per sender
// email (normalized, after validating with Zod) over a longer window.
export const RATE_LIMITS = {
  contactForm: { requests: 5, window: "10 m" },
  contactFormByEmail: { requests: 5, window: "1 h" },
} as const satisfies Record<string, RateLimitConfig>;

export type RateLimitName = keyof typeof RATE_LIMITS;

// Separate counters when previews and production share one Redis database.
const ENVIRONMENT = env.VERCEL_ENV ?? "local";

// Created lazily and reused across invocations of the same server instance.
const limiters = new Map<RateLimitName, Ratelimit>();

function getLimiter(name: RateLimitName, client: NonNullable<typeof redis>) {
  const existing = limiters.get(name);
  if (existing) return existing;

  const config: RateLimitConfig = RATE_LIMITS[name];
  const limiter = new Ratelimit({
    redis: client,
    limiter: Ratelimit.slidingWindow(config.requests, config.window),
    prefix: `ratelimit:${ENVIRONMENT}:${name}`,
    // Off: analytics keeps every identifier in Redis with no expiry (personal data, Ley 1581).
    // The sliding window keys expire on their own
    analytics: false,
    ephemeralCache: new Map(), // already-blocked identifiers are rejected in memory, no Redis call
    timeout: REDIS_TIMEOUT_MS, // if Redis is slow, let the request through instead of hanging the form
  });
  limiters.set(name, limiter);
  return limiter;
}

/**
 * Keyed hash of an identifier (IP, email): a plain SHA-256 of an IP is reversible by brute
 * force (2^32 addresses), so Redis only sees an HMAC with a secret it never stores.
 */
export function hashIdentifier(identifier: string, secret: string) {
  return createHmac("sha256", secret).update(identifier).digest("hex").slice(0, 32);
}

/** IPv6 is limited per /64 (one subscriber usually owns the whole block and can rotate inside it) */
function ipKey(ip: string) {
  if (isIP(ip) !== 6) return ip;
  const mapped = ip.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/i);
  if (mapped) return mapped[1];
  const [head, tail = ""] = ip.split("::");
  const headGroups = head ? head.split(":") : [];
  const tailGroups = ip.includes("::") && tail ? tail.split(":") : [];
  const groups = ip.includes("::")
    ? [...headGroups, ...Array(8 - headGroups.length - tailGroups.length).fill("0"), ...tailGroups]
    : headGroups;
  return `${groups.slice(0, 4).map(group => parseInt(group, 16).toString(16)).join(":")}::/64`;
}

type RateLimitResult = { blocked: false } | { blocked: true; message: string };

/**
 * Call it FIRST in public actions.
 * - identifier omitted -> the client IP is used. Emails: pass them trimmed and lowercased.
 * - Off outside production (`pnpm dev`) and without the Upstash variables. To test it
 *   locally: `pnpm build && pnpm start` with the Upstash variables set.
 * - Fails open: if Redis is down or slow, the request is allowed (never lose a message).
 * - Never throws.
 */
export async function checkRateLimit(name: RateLimitName, identifier?: string): Promise<RateLimitResult> {
  if (env.NODE_ENV !== "production" || !redis || !env.RATE_LIMIT_SECRET) return { blocked: false };

  // Redis failed recently on this instance: let the request through right away
  // instead of waiting another timeout (see the breaker in ./redis)
  if (isRedisPaused()) return { blocked: false };

  let rawKey: string;
  try {
    // Without the proxy headers (never on Vercel) every visitor would share this bucket
    rawKey = identifier ?? ipKey((await getClientIp()) ?? "unknown-ip");
  } catch (error) {
    reportError("Rate limit: could not read the client IP", { name }, error);
    return { blocked: false };
  }

  let result: Awaited<ReturnType<Ratelimit["limit"]>>;
  try {
    result = await getLimiter(name, redis).limit(hashIdentifier(rawKey, env.RATE_LIMIT_SECRET));
  } catch (error) {
    pauseRedis();
    reportError("Rate limit check failed: Redis paused", { name }, error);
    return { blocked: false };
  }

  const { success, reset, pending, reason } = result;

  // Background work of the limiter (none without analytics or multi-region, but cheap to
  // keep): on serverless the function can freeze before it finishes unless registered
  try {
    after(pending);
  } catch (error) {
    reportError("Rate limit: could not register pending work", { name }, error);
  }

  // Ratelimit let it through because Redis didn't answer within `timeout`
  if (reason === "timeout") {
    pauseRedis();
    reportError("Rate limit timed out: Redis paused", { name });
  }

  if (success) return { blocked: false };

  const minutes = Math.max(1, Math.ceil((reset - Date.now()) / 60_000));
  return {
    blocked: true,
    message: `Demasiados intentos. Intente de nuevo en ${minutes} ${minutes === 1 ? "minuto" : "minutos"}.`,
  };
}
