<script setup lang="ts">
import { computed, ref } from "vue";
import { Calendar, Check, Copy, Disc, Play, Video } from "lucide-vue-next";
import type { MeetingRecord } from "@models/meeting";
import { cn } from "@utils/cn";

/** Defines display properties for an AlignUI-styled upcoming, previous, or recorded meeting card. */
export interface MeetingCardProps {
  meeting: MeetingRecord;
  variant: "upcoming" | "previous" | "recording";
}

const props = defineProps<MeetingCardProps>();
const emit = defineEmits<{
  start: [roomName: string];
  copyLink: [roomName: string];
  playRecording: [recordingUrl: string];
}>();

const hasCopied = ref<boolean>(false);

const handleCopyClick = (): void => {
  emit("copyLink", props.meeting.roomName);
  hasCopied.value = true;
  setTimeout(() => (hasCopied.value = false), 2_000);
};

const formattedSchedule = computed<string>(() => {
  const parsedDate = new Date(props.meeting.scheduledAt);
  if (Number.isNaN(parsedDate.getTime())) return props.meeting.scheduledAt;
  return parsedDate.toLocaleString("en-US", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
});

const statusBadgeClass = computed<string>(() => {
  if (props.variant === "recording" || props.meeting.status === "live") {
    return "bg-emerald-50 text-emerald-700";
  }
  if (props.meeting.status === "upcoming") return "bg-amber-50 text-amber-700";
  return "bg-vela-surface-elevated text-vela-text-muted";
});
</script>

<template>
  <article
    class="align-card flex min-h-54 flex-col justify-between gap-5 p-5 transition-colors hover:border-vela-primary/40"
  >
    <div class="flex flex-col gap-3">
      <div class="flex-between gap-3">
        <div
          class="flex-center size-9 shrink-0 rounded-xl border border-vela-border bg-vela-surface-elevated text-vela-primary"
        >
          <Disc v-if="props.variant === 'recording'" class="size-4.5" />
          <Video v-else class="size-4.5" />
        </div>

        <span
          :class="
            cn(
              'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-medium uppercase',
              statusBadgeClass,
            )
          "
        >
          <span class="size-1.5 rounded-full bg-current" />
          {{ props.variant === "recording" ? "recorded" : props.meeting.status }}
        </span>
      </div>

      <div>
        <h3 class="line-clamp-1 text-base font-semibold text-vela-text">
          {{ props.meeting.title }}
        </h3>
        <p v-if="props.meeting.description" class="mt-1 line-clamp-2 text-xs text-vela-text-muted">
          {{ props.meeting.description }}
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2 font-mono text-[11px] text-vela-text-muted">
        <Calendar class="size-3.5 shrink-0 text-vela-text-subtle" />
        <span class="uppercase">{{ formattedSchedule }}</span>
        <span class="text-vela-text-subtle">&middot;</span>
        <span class="font-sans text-xs">{{ props.meeting.hostDisplayName }}</span>
      </div>
    </div>

    <div
      v-if="props.variant !== 'previous'"
      class="flex items-center gap-2 border-t border-vela-border pt-4"
    >
      <button
        v-if="props.variant === 'upcoming'"
        type="button"
        class="flex-center flex-1 cursor-pointer gap-1.5 rounded-full bg-vela-primary px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-vela-primary-hover"
        @click="emit('start', props.meeting.roomName)"
      >
        <Video class="size-3.5" />
        <span>Join Room</span>
      </button>

      <button
        v-if="props.variant === 'recording' && props.meeting.recordingUrl"
        type="button"
        class="flex-center flex-1 cursor-pointer gap-1.5 rounded-full bg-vela-primary px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-vela-primary-hover"
        @click="emit('playRecording', props.meeting.recordingUrl)"
      >
        <Play class="size-3.5" />
        <span>Play Recording</span>
      </button>

      <button
        type="button"
        class="flex-center cursor-pointer gap-1.5 rounded-full border border-vela-border bg-vela-surface px-3.5 py-2 text-xs font-medium text-vela-text-muted transition-colors hover:bg-vela-surface-elevated hover:text-vela-text"
        @click="handleCopyClick"
      >
        <Check v-if="hasCopied" class="size-3.5 text-vela-primary" />
        <Copy v-else class="size-3.5" />
        <span>{{ hasCopied ? "Copied" : "Copy" }}</span>
      </button>
    </div>
  </article>
</template>
