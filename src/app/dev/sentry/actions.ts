"use server";

import { env } from "@/data/env/server";
import { reportError } from "@/lib/reportError";

// Test actions of /dev/sentry (T6.2). An action stays callable by its id even when its page is a
// 404, so each one checks the same gate as the page: never on a deployment. The gate is Vercel's
// VERCEL_ENV: on another host it would be open, so change it if the hosting changes
function isDeployment() {
  return env.VERCEL_ENV !== undefined;
}

/** Thrown: reaches Sentry through onRequestError (instrumentation.ts) */
export async function throwServerError() {
  if (isDeployment()) return;
  throw new Error("Sentry test: server action threw");
}

/** Caught and reported by hand, like the contact action does */
export async function reportServerError() {
  if (isDeployment()) return;
  try {
    throw new Error("Sentry test: caught in a server action");
  } catch (error) {
    reportError("Sentry test: reportError from a server action", { source: "dev/sentry" }, error);
  }
}
