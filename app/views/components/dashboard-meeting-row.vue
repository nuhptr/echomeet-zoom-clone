<script setup lang="ts">
import { ref } from "vue";
import { Check, Copy, ExternalLink, Play } from "lucide-vue-next";
import type { MeetingRecord } from "@models/meeting";
import { copyToClipboardWithFeedback } from "@utils/clipboard";
import { cn } from "@utils/cn";

/** Defines properties for a single row in the AlignUI compact meetings table. */
export interface DashboardMeetingRowProps {
  meeting: MeetingRecord;
  density: "compact" | "detailed";
}

const props = defineProps<DashboardMeetingRowProps>();
const emit = defineEmits<{ join: [roomName: string]; playRecording: [url: string] }>();

const formatTableDate = (isoDate: string): string => {
  const parsedDate = new Date(isoDate);
  if (Number.isNaN(parsedDate.getTime())) return isoDate;
  return parsedDate.toLocaleString("en-US", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const hasCopied = ref<boolean>(false);

const copyInviteLink = async (): Promise<void> => {
  const inviteUrl = `${window.location.origin}/meeting/${props.meeting.roomName}`;
  if (await copyToClipboardWithFeedback(inviteUrl, "Meeting invite link copied!")) {
    hasCopied.value = true;
    setTimeout(() => (hasCopied.value = false), 2_000);
  }
};

const statusBadgeClass = (status: MeetingRecord["status"]): string => {
  if (status === "live") return "bg-emerald-50 text-emerald-700";
  if (status === "upcoming") return "bg-amber-50 text-amber-700";
  return "bg-vela-surface-elevated text-vela-text-muted";
};
</script>

<template>
  <tr class="transition-colors hover:bg-vela-surface-elevated/50">
    <td :class="props.density === 'compact' ? 'px-4 py-3' : 'px-4 py-4'">
      <p class="font-medium text-vela-text">{{ props.meeting.title }}</p>
      <p
        v-if="props.density === 'detailed' && props.meeting.description"
        class="text-xs text-vela-text-muted"
      >
        {{ props.meeting.description }}
      </p>
    </td>
    <td class="px-4 py-3 font-mono text-xs text-vela-text-muted uppercase">
      {{ formatTableDate(props.meeting.scheduledAt) }}
    </td>
    <td class="px-4 py-3">
      <button
        type="button"
        class="inline-flex cursor-pointer items-center gap-1.5 font-mono text-xs text-vela-text hover:text-vela-primary"
        @click="copyInviteLink"
      >
        <span>{{ props.meeting.roomName.toUpperCase() }}</span>
        <Check v-if="hasCopied" class="size-3.5 text-vela-primary" />
        <Copy v-else class="size-3.5 text-vela-text-subtle" />
      </button>
    </td>
    <td class="px-4 py-3 text-xs text-vela-text-muted">{{ props.meeting.hostDisplayName }}</td>
    <td class="px-4 py-3">
      <span
        :class="
          cn(
            'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-medium uppercase',
            statusBadgeClass(props.meeting.status),
          )
        "
      >
        <span class="size-1.5 rounded-full bg-current" />
        {{ props.meeting.status }}
      </span>
    </td>
    <td class="px-4 py-3 text-right">
      <div class="inline-flex items-center gap-1.5">
        <button
          v-if="props.meeting.recordingUrl"
          type="button"
          title="Play recording"
          class="flex-center size-7 cursor-pointer rounded-full border border-vela-border text-vela-text-muted hover:text-vela-primary"
          @click="emit('playRecording', props.meeting.recordingUrl)"
        >
          <Play class="size-3.5" />
        </button>
        <button
          type="button"
          title="Join room"
          class="flex-center size-7 cursor-pointer rounded-full border border-vela-border text-vela-text-muted hover:text-vela-primary"
          @click="emit('join', props.meeting.roomName)"
        >
          <ExternalLink class="size-3.5" />
        </button>
      </div>
    </td>
  </tr>
</template>
