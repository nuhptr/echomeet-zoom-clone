import { onBeforeUnmount } from "vue";
import { storeToRefs } from "pinia";
import { useMeetingRoomStore } from "@stores/meeting-room";
import type { MeetingRoomViewModel } from "@viewmodels/meeting-room-types";

/**
 * Connects a meeting room route to the Pinia `meeting-room` store and ensures
 * WebRTC teardown runs automatically when leaving the route.
 */
export function useMeetingRoom(roomName: string): MeetingRoomViewModel {
  const meetingRoomStore = useMeetingRoomStore();
  const {
    isSetupComplete,
    isConnecting,
    isMicrophoneEnabled,
    isCameraEnabled,
    isScreenSharing,
    isRecording,
    isSavingRecording,
    canEndMeeting,
    isParticipantsOpen,
    layoutMode,
    participants,
    statusMessage,
    errorMessage,
  } = storeToRefs(meetingRoomStore);

  onBeforeUnmount(() => {
    void meetingRoomStore.leaveMeeting();
  });

  return {
    isSetupComplete,
    isConnecting,
    isMicrophoneEnabled,
    isCameraEnabled,
    isScreenSharing,
    isRecording,
    isSavingRecording,
    canEndMeeting,
    isParticipantsOpen,
    layoutMode,
    participants,
    statusMessage,
    errorMessage,
    joinMeeting: () => meetingRoomStore.joinMeeting(roomName),
    toggleMicrophone: meetingRoomStore.toggleMicrophone,
    toggleCamera: meetingRoomStore.toggleCamera,
    toggleScreenShare: meetingRoomStore.toggleScreenShare,
    toggleRecording: meetingRoomStore.toggleRecording,
    cycleLayoutMode: meetingRoomStore.cycleLayoutMode,
    leaveMeeting: meetingRoomStore.leaveMeeting,
    endMeetingForAll: () => meetingRoomStore.endMeetingForAll(roomName),
  };
}
