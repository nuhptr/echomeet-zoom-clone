import { ref } from "vue";
import { defineStore } from "pinia";

/** Defines visual tone for transient global user feedback toasts. */
export type ToastTone = "success" | "error" | "info";

/** Represents an active toast notification rendered by `AppToaster`. */
export interface ToastItem {
  id: number;
  message: string;
  tone: ToastTone;
}

let nextToastIdentifier = 1;

/**
 * Pinia store managing transient global feedback toasts for copy, sync,
 * scheduling, recording, and error actions across all layouts.
 */
export const useToastStore = defineStore("toast", () => {
  const toasts = ref<ToastItem[]>([]);

  /** Dismisses a specific toast by identifier. */
  const dismissToast = (toastId: number): void => {
    toasts.value = toasts.value.filter((item) => item.id !== toastId);
  };

  /** Enqueues a toast message that automatically clears after `durationMs`. */
  const pushToast = (message: string, tone: ToastTone = "info", durationMs = 3_000): void => {
    const toastId = nextToastIdentifier++;
    toasts.value = [...toasts.value.slice(-2), { id: toastId, message, tone }];
    setTimeout(() => dismissToast(toastId), durationMs);
  };

  const showSuccess = (message: string): void => pushToast(message, "success");
  const showError = (message: string): void => pushToast(message, "error", 4_500);
  const showInfo = (message: string): void => pushToast(message, "info");

  return { toasts, pushToast, dismissToast, showSuccess, showError, showInfo };
});
