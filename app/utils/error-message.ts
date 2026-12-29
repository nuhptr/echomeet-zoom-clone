interface FetchErrorShape {
  data?: { message?: unknown };
  statusMessage?: unknown;
  message?: unknown;
}

/**
 * Extracts the server-provided human-readable message from `$fetch` or generic
 * runtime errors so UI alerts display actionable reasons instead of raw status lines.
 */
export function extractErrorMessage(caughtError: unknown, fallbackMessage: string): string {
  if (caughtError && typeof caughtError === "object") {
    const candidate = caughtError as FetchErrorShape;
    if (typeof candidate.data?.message === "string" && candidate.data.message.trim().length > 0) {
      return candidate.data.message.trim();
    }
    if (typeof candidate.message === "string" && candidate.message.trim().length > 0) {
      return candidate.message.trim();
    }
  }
  return fallbackMessage;
}
