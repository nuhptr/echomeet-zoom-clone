<script setup lang="ts">
import { ref } from "vue";
import { useToastStore } from "@stores/toast";
import { copyToClipboardWithFeedback } from "@utils/clipboard";
import { useMeetingRoom } from "@viewmodels/use-meeting-room";
import { useRequireAuth } from "@viewmodels/use-require-auth";
import MeetingSetup from "@views/components/meeting-setup.vue";
import ParticipantDrawer from "@views/components/participant-drawer.vue";
import RoomControls from "@views/components/room-controls.vue";
import VideoGallery from "@views/components/video-gallery.vue";

definePageMeta({ layout: "room" });

useRequireAuth();
const route = useRoute();
const roomName = String(route.params.id ?? "default-room");
const meetingRoom = useMeetingRoom(roomName);
const hasCopiedInvite = ref<boolean>(false);

const handleCopyInvite = async (): Promise<void> => {
  const inviteUrl = `${window.location.origin}/meeting/${roomName}`;
  if (
    await copyToClipboardWithFeedback(inviteUrl, "Invite link copied! Share it to let others join.")
  ) {
    hasCopiedInvite.value = true;
    setTimeout(() => (hasCopiedInvite.value = false), 2_500);
  }
};

const handleLeaveMeeting = async (): Promise<void> => {
  await meetingRoom.leaveMeeting();
  await navigateTo("/");
};

const handleEndMeeting = async (): Promise<void> => {
  if (await meetingRoom.endMeetingForAll()) {
    useToastStore().showInfo("Meeting ended for all participants.");
    await navigateTo("/");
  }
};
</script>

<template>
  <MeetingSetup
    v-if="!meetingRoom.isSetupComplete.value"
    :room-name="roomName"
    :is-microphone-enabled="meetingRoom.isMicrophoneEnabled.value"
    :is-camera-enabled="meetingRoom.isCameraEnabled.value"
    :is-connecting="meetingRoom.isConnecting.value"
    :error-message="meetingRoom.errorMessage.value"
    @toggle-microphone="meetingRoom.toggleMicrophone()"
    @toggle-camera="meetingRoom.toggleCamera()"
    @join-meeting="meetingRoom.joinMeeting()"
  />

  <section
    v-else
    class="vela-room-theme flex h-screen w-full flex-col gap-4 bg-vela-canvas p-4 text-vela-text lg:p-6"
  >
    <div class="flex min-h-0 flex-1 gap-4">
      <VideoGallery
        :participants="meetingRoom.participants.value"
        :layout-mode="meetingRoom.layoutMode.value"
      />

      <ParticipantDrawer
        v-if="meetingRoom.isParticipantsOpen.value"
        :participants="meetingRoom.participants.value"
        @close="meetingRoom.isParticipantsOpen.value = false"
      />
    </div>

    <div class="flex-center pb-1">
      <RoomControls
        :is-microphone-enabled="meetingRoom.isMicrophoneEnabled.value"
        :is-camera-enabled="meetingRoom.isCameraEnabled.value"
        :is-screen-sharing="meetingRoom.isScreenSharing.value"
        :is-recording="meetingRoom.isRecording.value"
        :is-saving-recording="meetingRoom.isSavingRecording.value"
        :layout-mode="meetingRoom.layoutMode.value"
        :participant-count="meetingRoom.participants.value.length"
        :can-end-meeting="meetingRoom.canEndMeeting.value"
        :is-participants-open="meetingRoom.isParticipantsOpen.value"
        :has-copied-invite="hasCopiedInvite"
        @toggle-microphone="meetingRoom.toggleMicrophone()"
        @toggle-camera="meetingRoom.toggleCamera()"
        @toggle-screen-share="meetingRoom.toggleScreenShare()"
        @toggle-recording="meetingRoom.toggleRecording()"
        @cycle-layout="meetingRoom.cycleLayoutMode()"
        @copy-invite="handleCopyInvite()"
        @toggle-participants="
          meetingRoom.isParticipantsOpen.value = !meetingRoom.isParticipantsOpen.value
        "
        @leave-meeting="handleLeaveMeeting()"
        @end-meeting="handleEndMeeting()"
      />
    </div>
  </section>
</template>
