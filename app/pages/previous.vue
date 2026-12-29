<script setup lang="ts">
import { useMeetingList } from "@viewmodels/use-meeting-list";
import MeetingListGrid from "@views/components/meeting-list-grid.vue";

const { previousMeetings, isLoading, errorMessage } = useMeetingList();
</script>

<template>
  <MeetingListGrid
    title="Previous Meetings"
    empty-message="No completed meetings found yet."
    variant="previous"
    :meetings="previousMeetings"
    :is-loading="isLoading"
    :error-message="errorMessage"
  />
</template>
