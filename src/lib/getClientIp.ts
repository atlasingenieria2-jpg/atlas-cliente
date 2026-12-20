// IP of the visitor, for rate limiting (skill upstash-ratelimit).
// Only callable from server actions, route handlers and server components.
import "server-only";
import { headers } from "next/headers";

// On Vercel these headers are set by the platform and client-sent values are
// overwritten, so they can be trusted. On any other host, check how its proxy
// sets them before trusting them: a client could spoof x-forwarded-for and
// bypass rate limits.
export async function getClientIp(): Promise<string | null> {
  const headersList = await headers();
  return headersList.get("x-real-ip") ?? headersList.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
}
