<script setup lang="ts">
import { watch } from "vue";
import { storeToRefs } from "pinia";
import { useMeetingCatalogStore } from "@stores/meeting-catalog";
import { useToastStore } from "@stores/toast";
import { openSafeExternalUrl } from "@utils/url";
import { useClock } from "@viewmodels/use-clock";
import DashboardHeroChart from "@views/components/dashboard-hero-chart.vue";
import DashboardMeetingsTable from "@views/components/dashboard-meetings-table.vue";
import DashboardQuickPanel from "@views/components/dashboard-quick-panel.vue";

const { formattedTime, formattedDate } = useClock();
const { isLoaded, isSignedIn } = useAuth();
const meetingCatalogStore = useMeetingCatalogStore();
const { meetings, searchQuery, upcomingMeetings, previousMeetings, recordedMeetings, isLoading } =
  storeToRefs(meetingCatalogStore);

watch(
  [isLoaded, isSignedIn],
  ([authReady, signedIn]) => {
    if (authReady && signedIn) void meetingCatalogStore.fetchMeetings();
  },
  { immediate: true },
);

const handleRefreshMeetings = async (): Promise<void> => {
  await meetingCatalogStore.fetchMeetings(true);
  if (meetingCatalogStore.errorMessage) {
    useToastStore().showError(meetingCatalogStore.errorMessage);
  } else {
    useToastStore().showSuccess("Meetings refreshed.");
  }
};

const handleJoinRoom = (roomName: string): void => {
  void navigateTo(`/meeting/${encodeURIComponent(roomName)}`);
};

const handlePlayRecording = (recordingUrl: string): void => {
  openSafeExternalUrl(recordingUrl);
};
</script>

<template>
  <section class="flex flex-col gap-8">
    <div
      class="grid grid-cols-1 overflow-hidden rounded-2xl border border-vela-border bg-vela-surface lg:grid-cols-12"
    >
      <DashboardHeroChart
        :formatted-time="formattedTime"
        :formatted-date="formattedDate"
        :meetings="meetings"
        :upcoming-count="upcomingMeetings.length"
        :completed-count="previousMeetings.length"
        :recordings-count="recordedMeetings.length"
        @refresh="handleRefreshMeetings"
      />
      <DashboardQuickPanel />
    </div>

    <DashboardMeetingsTable
      :meetings="meetings"
      :search-query="searchQuery"
      :is-loading="isLoading"
      @join="handleJoinRoom"
      @play-recording="handlePlayRecording"
    />
  </section>
</template>
