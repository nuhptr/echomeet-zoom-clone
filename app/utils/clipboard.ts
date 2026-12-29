import { useToastStore } from "@stores/toast";

/**
 * Copies text to the browser clipboard and displays an immediate global toast
 * confirming success or reporting clipboard permission failure.
 */
export async function copyToClipboardWithFeedback(
  textToCopy: string,
  successMessage = "Copied to clipboard.",
): Promise<boolean> {
  const toastStore = useToastStore();
  if (typeof navigator === "undefined" || !navigator.clipboard) {
    toastStore.showError("Clipboard is not available in this browser.");
    return false;
  }

  try {
    await navigator.clipboard.writeText(textToCopy);
    toastStore.showSuccess(successMessage);
    return true;
  } catch {
    toastStore.showError("Unable to copy to clipboard.");
    return false;
  }
}
