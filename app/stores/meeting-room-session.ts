import type { RoomLayoutMode } from "@models/meeting";
import type { RoomParticipantState, VideoRoomPort } from "@models/video-client";
import { getStoreDependencies } from "@stores/store-dependencies";

const LAYOUT_SEQUENCE: readonly RoomLayoutMode[] = ["grid", "speaker-left", "speaker-right"];

/** Creates the default reactive state shape for an active meeting room store. */
export function createInitialRoomState(): {
  activeRoomName: string;
  isSetupComplete: boolean;
  isConnecting: boolean;
  isMicrophoneEnabled: boolean;
  isCameraEnabled: boolean;
  isScreenSharing: boolean;
  isRecording: boolean;
  isSavingRecording: boolean;
  canEndMeeting: boolean;
  isParticipantsOpen: boolean;
  layoutMode: RoomLayoutMode;
  statusMessage: string | null;
  errorMessage: string | null;
} {
  return {
    activeRoomName: "",
    isSetupComplete: false,
    isConnecting: false,
    isMicrophoneEnabled: true,
    isCameraEnabled: true,
    isScreenSharing: false,
    isRecording: false,
    isSavingRecording: false,
    canEndMeeting: false,
    isParticipantsOpen: false,
    layoutMode: "grid",
    statusMessage: null,
    errorMessage: null,
  };
}

/** Returns the next gallery layout mode in the room layout cycle. */
export function getNextRoomLayout(currentLayout: RoomLayoutMode): RoomLayoutMode {
  const currentIndex = LAYOUT_SEQUENCE.indexOf(currentLayout);
  return LAYOUT_SEQUENCE[(currentIndex + 1) % LAYOUT_SEQUENCE.length] ?? "grid";
}

/**
 * Holds the imperative WebRTC room connection handle outside Pinia reactive state
 * so LiveKit client internals and MediaStream objects are never deep-proxied.
 */
let activeVideoRoom: VideoRoomPort | null = null;

/** Requests a signed LiveKit token, connects to the room, and returns host end permission. */
export async function joinRoomSession(options: {
  roomName: string;
  isMicrophoneEnabled: boolean;
  isCameraEnabled: boolean;
  onParticipantsChanged: (participants: RoomParticipantState[]) => void;
  onDisconnected: () => void;
}): Promise<{ canEndMeeting: boolean }> {
  await disconnectRoomSession();
  const { meetingRepository, createVideoRoom } = getStoreDependencies();
  const tokenGrant = await meetingRepository.requestRoomToken(options.roomName);
  const roomClient = createVideoRoom();
  roomClient.subscribeParticipants(options.onParticipantsChanged);
  roomClient.subscribeDisconnected(options.onDisconnected);
  await roomClient.connect(tokenGrant.serverUrl, tokenGrant.token);
  try {
    await roomClient.setMicrophoneEnabled(options.isMicrophoneEnabled);
    await roomClient.setCameraEnabled(options.isCameraEnabled);
  } catch (caughtError: unknown) {
    await roomClient.disconnect();
    throw caughtError;
  }
  activeVideoRoom = roomClient;
  return { canEndMeeting: tokenGrant.canEndMeeting };
}

/** Disconnects and releases the active WebRTC room client if connected. */
export async function disconnectRoomSession(): Promise<void> {
  if (!activeVideoRoom) return;
  const roomToClose = activeVideoRoom;
  activeVideoRoom = null;
  await roomToClose.disconnect();
}

/** Syncs microphone mute state with the active WebRTC room when connected. */
export async function syncSessionMicrophone(enabled: boolean): Promise<void> {
  if (activeVideoRoom) await activeVideoRoom.setMicrophoneEnabled(enabled);
}

/** Syncs camera capture state with the active WebRTC room when connected. */
export async function syncSessionCamera(enabled: boolean): Promise<void> {
  if (activeVideoRoom) await activeVideoRoom.setCameraEnabled(enabled);
}

/** Syncs screen sharing state with the active WebRTC room when connected. */
export async function syncSessionScreenShare(enabled: boolean): Promise<boolean> {
  if (!activeVideoRoom) return false;
  await activeVideoRoom.setScreenShareEnabled(enabled);
  return true;
}
