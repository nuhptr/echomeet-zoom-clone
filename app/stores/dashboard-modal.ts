import { ref } from "vue";
import { defineStore } from "pinia";
import { useMeetingCatalogStore } from "@stores/meeting-catalog";
import { useToastStore } from "@stores/toast";
import { extractErrorMessage } from "@utils/error-message";
import {
  buildMeetingPayload,
  copyRoomInviteUrl,
  createDefaultScheduleInput,
  extractRoomName,
} from "@stores/dashboard-modal-helpers";

/** Identifies which quick-action modal is currently open on the dashboard. */
export type DashboardModalMode = "instant" | "schedule" | "join" | "created" | null;

/**
 * Pinia store coordinating dashboard quick-action modals, form inputs, and
 * synchronized meeting creation via the shared meeting catalog store.
 */
export const useDashboardModalStore = defineStore("dashboard-modal", () => {
  const activeModal = ref<DashboardModalMode>(null);
  const meetingTitle = ref<string>("");
  const meetingDescription = ref<string>("");
  const scheduledDateTime = ref<string>(createDefaultScheduleInput());
  const joinRoomInput = ref<string>("");
  const createdRoomName = ref<string>("");
  const isSubmitting = ref<boolean>(false);
  const errorMessage = ref<string | null>(null);

  /** Opens a dashboard quick-action modal and clears prior validation errors. */
  const openModal = (mode: Exclude<DashboardModalMode, null>): void => {
    errorMessage.value = null;
    activeModal.value = mode;
  };

  /** Closes the active dashboard modal and resets transient error messages. */
  const closeModal = (): void => {
    activeModal.value = null;
    errorMessage.value = null;
  };

  /** Executes the active modal workflow (join, copy invite, instant, or schedule). */
  const confirmModalAction = async (): Promise<void> => {
    errorMessage.value = null;
    if (!activeModal.value) return;
    if (activeModal.value === "join") {
      const targetRoomName = extractRoomName(joinRoomInput.value);
      if (!targetRoomName) {
        errorMessage.value = "Please enter a valid meeting link or room ID.";
        return;
      }
      closeModal();
      await navigateTo(`/meeting/${encodeURIComponent(targetRoomName)}`);
      return;
    }
    if (activeModal.value === "created") {
      await copyRoomInviteUrl(createdRoomName.value);
      useToastStore().showSuccess("Meeting invite link copied!");
      closeModal();
      return;
    }

    isSubmitting.value = true;
    try {
      const isInstant = activeModal.value === "instant";
      const createdRecord = await useMeetingCatalogStore().createMeeting(
        buildMeetingPayload({
          title: meetingTitle.value,
          description: meetingDescription.value,
          scheduledDateTime: scheduledDateTime.value,
          isInstant,
        }),
      );
      meetingTitle.value = "";
      meetingDescription.value = "";
      if (isInstant) {
        closeModal();
        await navigateTo(`/meeting/${encodeURIComponent(createdRecord.roomName)}`);
      } else {
        createdRoomName.value = createdRecord.roomName;
        activeModal.value = "created";
        useToastStore().showSuccess("Meeting scheduled!");
      }
    } catch (caughtError: unknown) {
      errorMessage.value = extractErrorMessage(caughtError, "Action failed.");
    } finally {
      isSubmitting.value = false;
    }
  };

  return {
    activeModal,
    meetingTitle,
    meetingDescription,
    scheduledDateTime,
    joinRoomInput,
    createdRoomName,
    isSubmitting,
    errorMessage,
    openModal,
    closeModal,
    confirmModalAction,
  };
});
