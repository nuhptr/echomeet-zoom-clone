import { useToastStore } from "@stores/toast";

/**
 * Validates that an outbound URL uses an allowed protocol (`https:`, or `http:`
 * strictly for localhost during development) before opening in a new tab.
 */
export function isSafeExternalUrl(rawUrl: string): boolean {
  try {
    const parsedUrl = new URL(rawUrl);
    if (parsedUrl.protocol === "https:") return true;
    if (
      parsedUrl.protocol === "http:" &&
      (parsedUrl.hostname === "localhost" || parsedUrl.hostname === "127.0.0.1")
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

/** Safely opens an external recording URL after validating its scheme allowlist. */
export function openSafeExternalUrl(rawUrl: string): void {
  if (!isSafeExternalUrl(rawUrl)) {
    useToastStore().showError("Blocked invalid or unsafe recording URL.");
    return;
  }
  if (typeof window !== "undefined") {
    window.open(rawUrl, "_blank", "noopener,noreferrer");
  }
}
