import type { Ref, ShallowRef } from "vue";
import type { RoomLayoutMode } from "@models/meeting";
import type { RoomParticipantState } from "@models/video-client";

/**
 * Coordinates pre-call setup, live WebRTC media controls, layout, and teardown for a room.
 */
export interface MeetingRoomViewModel {
  isSetupComplete: Ref<boolean>;
  isConnecting: Ref<boolean>;
  isMicrophoneEnabled: Ref<boolean>;
  isCameraEnabled: Ref<boolean>;
  isScreenSharing: Ref<boolean>;
  isRecording: Ref<boolean>;
  isSavingRecording: Ref<boolean>;
  canEndMeeting: Ref<boolean>;
  isParticipantsOpen: Ref<boolean>;
  layoutMode: Ref<RoomLayoutMode>;
  participants: ShallowRef<RoomParticipantState[]>;
  statusMessage: Ref<string | null>;
  errorMessage: Ref<string | null>;
  joinMeeting: () => Promise<void>;
  toggleMicrophone: () => Promise<void>;
  toggleCamera: () => Promise<void>;
  toggleScreenShare: () => Promise<void>;
  toggleRecording: () => Promise<void>;
  cycleLayoutMode: () => void;
  leaveMeeting: () => Promise<void>;
  endMeetingForAll: () => Promise<boolean>;
}
