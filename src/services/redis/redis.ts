// Single shared Redis instance (skill upstash-ratelimit). Today it only backs the rate limit
// of the contact form; any future direct call also fails open (add withRedisTimeout from the
// skill's reference with the first one).
import "server-only";
import { Redis } from "@upstash/redis";
import { env } from "@/data/env/server";

// Everything Redis does here sits in front of the contact form and fails open: a slow
// or down Redis must cost about a second, never lose a message.
export const REDIS_TIMEOUT_MS = 1_000;

// null without credentials (allowed outside Vercel Production): rate limiting is then off
export const redis =
  env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN
    ? new Redis({
        url: env.UPSTASH_REDIS_REST_URL,
        token: env.UPSTASH_REDIS_REST_TOKEN,
        // The SDK default is 5 retries with exp(n) * 50 ms backoff: ~11.6 s on a
        // network error before the caller sees it. One quick retry is enough.
        retry: { retries: 1, backoff: () => 100 },
        // Per request: a hung connection is aborted instead of waiting on it
        signal: () => AbortSignal.timeout(REDIS_TIMEOUT_MS),
      })
    : null;

// ---------- Circuit breaker ----------
// One submit makes two Redis calls (limit per IP, then per email): with a hung Redis
// each one would wait its full timeout. After a failure this server instance skips
// Redis for a while and fails open right away; the next call after the pause tries again.
const BREAKER_PAUSE_MS = 30_000;
let skipRedisUntil = 0;

export function isRedisPaused() {
  return Date.now() < skipRedisUntil;
}

export function pauseRedis() {
  skipRedisUntil = Date.now() + BREAKER_PAUSE_MS;
}
