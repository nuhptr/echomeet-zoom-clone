<script setup lang="ts">
import { copyToClipboardWithFeedback } from "@utils/clipboard";
import { openSafeExternalUrl } from "@utils/url";
import { useMeetingList } from "@viewmodels/use-meeting-list";
import MeetingListGrid from "@views/components/meeting-list-grid.vue";

const { recordedMeetings, isLoading, errorMessage } = useMeetingList();

const handlePlayRecording = (recordingUrl: string): void => {
  openSafeExternalUrl(recordingUrl);
};

const handleCopyInviteLink = async (roomName: string): Promise<void> => {
  await copyToClipboardWithFeedback(
    `${window.location.origin}/meeting/${roomName}`,
    "Meeting link copied!",
  );
};
</script>

<template>
  <MeetingListGrid
    title="Recordings"
    empty-message="No meeting recordings are available yet."
    variant="recording"
    :meetings="recordedMeetings"
    :is-loading="isLoading"
    :error-message="errorMessage"
    @play-recording="handlePlayRecording"
    @copy-link="handleCopyInviteLink"
  />
</template>
