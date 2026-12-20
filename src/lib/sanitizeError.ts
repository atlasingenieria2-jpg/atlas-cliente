// Fields that identify a failure without carrying personal data
const SAFE_FIELDS = ["code", "status", "statusCode", "name"] as const;

// Raw errors can carry personal data: API errors (e.g. Resend) may echo request
// fields. Keep only the name, the message, the stack frames and a few safe fields,
// also from the cause. Shared by reportError (server) and reportClientError (browser)
export function sanitizeError(error: unknown, depth = 0): unknown {
  if (!(error instanceof Error)) return error === undefined ? undefined : String(error).slice(0, 200);

  const safe: Record<string, unknown> = {
    name: error.name,
    message: error.message.slice(0, 500),
    // Frames only: the stack starts with the full message, which may span several lines
    stack: error.stack
      ?.split("\n")
      .filter(line => /^\s+at /.test(line))
      .join("\n"),
  };
  for (const field of SAFE_FIELDS) {
    const value = (error as unknown as Record<string, unknown>)[field];
    if (typeof value === "string" || typeof value === "number") safe[field] = value;
  }
  if (error.cause !== undefined && depth < 2) safe.cause = sanitizeError(error.cause, depth + 1);
  return safe;
}
