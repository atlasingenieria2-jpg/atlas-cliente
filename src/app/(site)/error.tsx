"use client";

import { ErrorScreen } from "@/components/ErrorScreen";
import { useReportBoundaryError } from "@/hooks/useReportBoundaryError";

// Error in a public page (T6.2): the group layout (header and footer) stays up around it
export default function SiteError({ error, retry }: { error: unknown; retry: () => void }) {
  useReportBoundaryError(error, "site");
  return <ErrorScreen retry={retry} />;
}
