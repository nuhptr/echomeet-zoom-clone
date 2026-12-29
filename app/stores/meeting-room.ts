import { reactive, shallowRef, toRefs } from "vue";
import { defineStore } from "pinia";
import type { RoomParticipantState } from "@models/video-client";
import { cancelRoomRecording } from "@data/room-recorder";
import { useMeetingCatalogStore } from "@stores/meeting-catalog";
import { toggleRoomRecordingState } from "@stores/meeting-room-recording";
import { useToastStore } from "@stores/toast";
import { extractErrorMessage } from "@utils/error-message";
import {
  createInitialRoomState,
  disconnectRoomSession,
  getNextRoomLayout,
  joinRoomSession,
  syncSessionCamera,
  syncSessionMicrophone,
  syncSessionScreenShare,
} from "@stores/meeting-room-session";

/**
 * Pinia store managing active meeting room state, media toggles, recording,
 * gallery layout, participant drawer visibility, and coordinated teardown.
 */
export const useMeetingRoomStore = defineStore("meeting-room", () => {
  const roomState = reactive(createInitialRoomState());
  const participants = shallowRef<RoomParticipantState[]>([]);

  /** Disconnects the active WebRTC room and resets transient call state. */
  const leaveMeeting = async (): Promise<void> => {
    cancelRoomRecording();
    await disconnectRoomSession();
    participants.value = [];
    Object.assign(roomState, createInitialRoomState(), {
      isMicrophoneEnabled: roomState.isMicrophoneEnabled,
      isCameraEnabled: roomState.isCameraEnabled,
    });
  };

  /** Connects to the specified LiveKit room and initializes local media tracks. */
  const joinMeeting = async (roomName: string): Promise<void> => {
    roomState.activeRoomName = roomName;
    roomState.isConnecting = true;
    roomState.errorMessage = null;
    try {
      const session = await joinRoomSession({
        roomName,
        isMicrophoneEnabled: roomState.isMicrophoneEnabled,
        isCameraEnabled: roomState.isCameraEnabled,
        onParticipantsChanged: (nextParticipants) => {
          participants.value = nextParticipants;
          const localParticipant = nextParticipants.find((item) => item.isLocal);
          if (localParticipant && roomState.isSetupComplete) {
            roomState.isScreenSharing = localParticipant.isScreenShareEnabled;
            roomState.isMicrophoneEnabled = localParticipant.isMicrophoneEnabled;
            roomState.isCameraEnabled = localParticipant.isCameraEnabled;
          }
        },
        onDisconnected: () => {
          cancelRoomRecording();
          roomState.isRecording = false;
          roomState.isScreenSharing = false;
          roomState.isSetupComplete = false;
          participants.value = [];
        },
      });
      roomState.canEndMeeting = session.canEndMeeting;
      roomState.isSetupComplete = true;
    } catch (caughtError: unknown) {
      roomState.errorMessage = extractErrorMessage(caughtError, "Failed to join meeting room.");
    } finally {
      roomState.isConnecting = false;
    }
  };

  const reportRoomError = (caughtError: unknown, fallback: string): void => {
    const message = extractErrorMessage(caughtError, fallback);
    roomState.errorMessage = message;
    if (roomState.isSetupComplete) useToastStore().showError(message);
  };

  const toggleMicrophone = async (): Promise<void> => {
    const nextState = !roomState.isMicrophoneEnabled;
    try {
      await syncSessionMicrophone(nextState);
      roomState.isMicrophoneEnabled = nextState;
    } catch (caughtError: unknown) {
      reportRoomError(caughtError, "Unable to toggle microphone.");
    }
  };
  const toggleCamera = async (): Promise<void> => {
    const nextState = !roomState.isCameraEnabled;
    try {
      await syncSessionCamera(nextState);
      roomState.isCameraEnabled = nextState;
    } catch (caughtError: unknown) {
      reportRoomError(caughtError, "Unable to toggle camera.");
    }
  };
  const toggleScreenShare = async (): Promise<void> => {
    const nextState = !roomState.isScreenSharing;
    try {
      if (await syncSessionScreenShare(nextState)) roomState.isScreenSharing = nextState;
    } catch (caughtError: unknown) {
      reportRoomError(caughtError, "Unable to toggle screen share.");
    }
  };
  const cycleLayoutMode = (): void => {
    roomState.layoutMode = getNextRoomLayout(roomState.layoutMode);
  };
  const toggleRecording = (): Promise<void> =>
    toggleRoomRecordingState(roomState, participants.value);
  const endMeetingForAll = async (roomName?: string): Promise<boolean> => {
    const targetRoomName = roomName ?? roomState.activeRoomName;
    try {
      if (targetRoomName) await useMeetingCatalogStore().endMeeting(targetRoomName);
      await leaveMeeting();
      return true;
    } catch (caughtError: unknown) {
      reportRoomError(caughtError, "Unable to end meeting.");
      return false;
    }
  };

  return {
    ...toRefs(roomState),
    participants,
    joinMeeting,
    leaveMeeting,
    toggleMicrophone,
    toggleCamera,
    toggleScreenShare,
    toggleRecording,
    cycleLayoutMode,
    endMeetingForAll,
  };
});
