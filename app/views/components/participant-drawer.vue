<script setup lang="ts">
import { Mic, MicOff, Video, VideoOff, X } from "lucide-vue-next";
import type { RoomParticipantState } from "@models/video-client";

/** Defines properties for the in-room participant roster side panel. */
export interface ParticipantDrawerProps {
  participants: RoomParticipantState[];
}

const props = defineProps<ParticipantDrawerProps>();
const emit = defineEmits<{ close: [] }>();
</script>

<template>
  <aside
    class="flex w-72 shrink-0 flex-col gap-4 rounded-2xl border border-vela-border bg-vela-surface p-4"
  >
    <div class="flex-between">
      <h2 class="medium-16 text-vela-text">Participants ({{ props.participants.length }})</h2>
      <button
        type="button"
        aria-label="Close participants"
        class="flex-center size-8 cursor-pointer rounded-lg text-vela-text-muted hover:bg-vela-surface-elevated"
        @click="emit('close')"
      >
        <X class="size-4" />
      </button>
    </div>

    <ul class="flex flex-col gap-2.5 overflow-y-auto">
      <li
        v-for="participantItem in props.participants"
        :key="participantItem.identity"
        class="flex-between rounded-xl bg-vela-surface-elevated px-3.5 py-2.5"
      >
        <span class="medium-14 truncate text-vela-text">
          {{ participantItem.displayName }}
          <span v-if="participantItem.isLocal" class="text-xs text-vela-text-muted">(You)</span>
        </span>
        <div class="flex shrink-0 items-center gap-2">
          <Mic v-if="participantItem.isMicrophoneEnabled" class="size-4 text-vela-text-muted" />
          <MicOff v-else class="size-4 text-vela-danger" />
          <Video v-if="participantItem.isCameraEnabled" class="size-4 text-vela-text-muted" />
          <VideoOff v-else class="size-4 text-vela-danger" />
        </div>
      </li>
    </ul>
  </aside>
</template>
