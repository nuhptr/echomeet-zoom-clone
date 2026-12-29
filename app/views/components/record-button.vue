<script setup lang="ts">
import { CircleDot, Square } from "lucide-vue-next";
import ControlButton from "@views/components/control-button.vue";

/** Defines properties for the host call recording toggle button. */
export interface RecordButtonProps {
  isRecording: boolean;
  isSavingRecording: boolean;
}

const props = defineProps<RecordButtonProps>();
const emit = defineEmits<{ toggle: [] }>();
</script>

<template>
  <ControlButton
    :label="props.isRecording ? 'Stop and save recording' : 'Start recording'"
    :tone="props.isRecording ? 'danger' : 'neutral'"
    :disabled="props.isSavingRecording"
    is-pill
    @activate="emit('toggle')"
  >
    <Square v-if="props.isRecording" class="size-4 fill-current" />
    <CircleDot v-else class="size-4" />
    <span>
      {{ props.isSavingRecording ? "Saving..." : props.isRecording ? "Stop Rec" : "Rec" }}
    </span>
  </ControlButton>
</template>
