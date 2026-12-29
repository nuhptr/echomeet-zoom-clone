<script setup lang="ts">
import { computed } from "vue";
import type { RoomLayoutMode } from "@models/meeting";
import type { RoomParticipantState } from "@models/video-client";
import VideoTile from "@views/components/video-tile.vue";
import { cn } from "@utils/cn";

/** Defines properties for rendering participants in responsive grid or speaker layouts. */
export interface VideoGalleryProps {
  participants: RoomParticipantState[];
  layoutMode: RoomLayoutMode;
}

const props = defineProps<VideoGalleryProps>();

const featuredParticipant = computed(() => props.participants[0] ?? null);
const secondaryParticipants = computed(() => props.participants.slice(1));

const gridColumnsClass = computed<string>(() => {
  const count = props.participants.length;
  if (count <= 1) return "grid-cols-1";
  if (count <= 4) return "grid-cols-1 md:grid-cols-2";
  return "grid-cols-1 md:grid-cols-2 xl:grid-cols-3";
});
</script>

<template>
  <div
    v-if="props.layoutMode === 'grid' || props.participants.length <= 1"
    :class="cn('grid min-h-0 flex-1 auto-rows-fr gap-4', gridColumnsClass)"
  >
    <VideoTile
      v-for="participantItem in props.participants"
      :key="participantItem.identity"
      :participant="participantItem"
      :is-featured="props.participants.length === 1"
    />
  </div>

  <div
    v-else
    :class="
      cn(
        'flex min-h-0 flex-1 flex-col gap-4 lg:flex-row',
        props.layoutMode === 'speaker-right' && 'lg:flex-row-reverse',
      )
    "
  >
    <div v-if="featuredParticipant" class="min-h-0 flex-1">
      <VideoTile :participant="featuredParticipant" is-featured />
    </div>

    <div
      v-if="secondaryParticipants.length > 0"
      class="flex gap-3 overflow-y-auto lg:w-72 lg:flex-col"
    >
      <VideoTile
        v-for="participantItem in secondaryParticipants"
        :key="participantItem.identity"
        :participant="participantItem"
      />
    </div>
  </div>
</template>
