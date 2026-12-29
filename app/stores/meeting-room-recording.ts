import type { RoomParticipantState } from "@models/video-client";
import { startRoomRecording, stopAndUploadRoomRecording } from "@data/room-recorder";
import { useMeetingCatalogStore } from "@stores/meeting-catalog";
import { useToastStore } from "@stores/toast";
import { extractErrorMessage } from "@utils/error-message";

/** Target state slice updated during recording start, stop, and upload. */
export interface RecordingStateSlice {
  activeRoomName: string;
  isRecording: boolean;
  isSavingRecording: boolean;
  statusMessage: string | null;
  errorMessage: string | null;
}

/** Toggles browser WebM recording and reports status via floating toasts. */
export async function toggleRoomRecordingState(
  roomState: RecordingStateSlice,
  participants: RoomParticipantState[],
): Promise<void> {
  if (roomState.isSavingRecording) return;
  const toastStore = useToastStore();
  roomState.errorMessage = null;
  roomState.statusMessage = null;

  try {
    if (!roomState.isRecording) {
      await startRoomRecording(participants);
      roomState.isRecording = true;
      toastStore.showInfo("Recording started...");
      return;
    }
    roomState.isRecording = false;
    roomState.isSavingRecording = true;
    const updatedMeeting = await stopAndUploadRoomRecording(roomState.activeRoomName);
    useMeetingCatalogStore().upsertMeeting(updatedMeeting);
    toastStore.showSuccess("Recording saved! Available on the Recordings page.");
  } catch (caughtError: unknown) {
    const message = extractErrorMessage(caughtError, "Unable to save recording.");
    roomState.errorMessage = message;
    toastStore.showError(message);
  } finally {
    roomState.isSavingRecording = false;
  }
}
