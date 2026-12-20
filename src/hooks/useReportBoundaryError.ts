"use client";

import { useEffect } from "react";
import { reportClientError } from "@/lib/reportClientError";

// Error boundaries (error.tsx, global-error.tsx) swallow the error to show a fallback, so Sentry
// never sees it: report it once per error (T6.2)
export function useReportBoundaryError(error: unknown, boundary: string) {
  useEffect(() => {
    // A `digest` means it was thrown on the server: onRequestError already reported it there with
    // the real stack. The browser only gets a generic message, so reporting it again would lump
    // every server failure into one client issue
    if (error instanceof Error && "digest" in error && error.digest) return;
    reportClientError(`Unhandled error caught by the ${boundary} error boundary`, undefined, error);
  }, [error, boundary]);
}
