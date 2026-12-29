<script setup lang="ts">
import { copyToClipboardWithFeedback } from "@utils/clipboard";
import { useMeetingList } from "@viewmodels/use-meeting-list";
import MeetingListGrid from "@views/components/meeting-list-grid.vue";

const { upcomingMeetings, isLoading, errorMessage } = useMeetingList();

const handleStartMeeting = (roomName: string): void => {
  void navigateTo(`/meeting/${encodeURIComponent(roomName)}`);
};

const handleCopyInviteLink = async (roomName: string): Promise<void> => {
  await copyToClipboardWithFeedback(
    `${window.location.origin}/meeting/${roomName}`,
    "Meeting invite link copied!",
  );
};
</script>

<template>
  <MeetingListGrid
    title="Upcoming Meetings"
    empty-message="You have no upcoming meetings scheduled yet."
    variant="upcoming"
    :meetings="upcomingMeetings"
    :is-loading="isLoading"
    :error-message="errorMessage"
    @start="handleStartMeeting"
    @copy-link="handleCopyInviteLink"
  />
</template>
