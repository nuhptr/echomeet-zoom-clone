<script setup lang="ts">
import { Plus } from "lucide-vue-next";
import type { MeetingRecord } from "@models/meeting";
import { useDashboardActions } from "@viewmodels/use-dashboard-actions";
import MeetingCard from "@views/components/meeting-card.vue";

/** Defines properties for rendering a categorized grid of AlignUI meeting cards. */
export interface MeetingListGridProps {
  title: string;
  emptyMessage: string;
  meetings: MeetingRecord[];
  variant: "upcoming" | "previous" | "recording";
  isLoading: boolean;
  errorMessage: string | null;
}

const props = defineProps<MeetingListGridProps>();
const emit = defineEmits<{
  start: [roomName: string];
  copyLink: [roomName: string];
  playRecording: [recordingUrl: string];
}>();

const dashboard = useDashboardActions();
</script>

<template>
  <section class="flex flex-col gap-6">
    <div class="flex-between flex-wrap gap-3 border-b border-vela-border pb-4">
      <div class="flex items-center gap-2.5">
        <h1 class="text-xl font-semibold tracking-tight text-vela-text">{{ props.title }}</h1>
        <span
          class="rounded-full border border-vela-border bg-vela-surface-elevated px-2.5 py-0.5 font-mono text-xs text-vela-text-muted"
        >
          {{ props.meetings.length }}
        </span>
      </div>

      <button
        v-if="props.variant === 'upcoming'"
        type="button"
        class="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-vela-primary px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-vela-primary-hover"
        @click="dashboard.openModal('schedule')"
      >
        <Plus class="size-3.5" />
        <span>Schedule Meeting</span>
      </button>
    </div>

    <p
      v-if="props.errorMessage"
      class="rounded-xl border border-vela-danger/30 bg-vela-danger/10 p-4 text-xs text-vela-danger"
    >
      {{ props.errorMessage }}
    </p>

    <div v-if="props.isLoading" class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      <div
        v-for="placeholderIndex in 3"
        :key="placeholderIndex"
        class="h-52 animate-pulse rounded-2xl border border-vela-border bg-vela-surface-elevated"
      />
    </div>

    <div
      v-else-if="props.meetings.length === 0"
      class="flex-center min-h-56 flex-col gap-2 rounded-2xl border border-dashed border-vela-border bg-vela-surface-elevated/50 p-8 text-center"
    >
      <p class="text-sm font-medium text-vela-text">{{ props.emptyMessage }}</p>
      <p class="text-xs text-vela-text-muted">
        Meetings you create or record in VelaMeet will appear here automatically.
      </p>
    </div>

    <div v-else class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      <MeetingCard
        v-for="meetingItem in props.meetings"
        :key="meetingItem.identifier"
        :meeting="meetingItem"
        :variant="props.variant"
        @start="emit('start', $event)"
        @copy-link="emit('copyLink', $event)"
        @play-recording="emit('playRecording', $event)"
      />
    </div>
  </section>
</template>
