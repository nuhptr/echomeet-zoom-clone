<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watchEffect } from "vue";
import { MicOff, MonitorUp } from "lucide-vue-next";
import type { RoomParticipantState } from "@models/video-client";
import { cn } from "@utils/cn";

/** Defines properties for rendering a single participant video and audio tile. */
export interface VideoTileProps {
  participant: RoomParticipantState;
  isFeatured?: boolean;
}

const props = withDefaults(defineProps<VideoTileProps>(), {
  isFeatured: false,
});

const videoElement = ref<HTMLVideoElement | null>(null);
const audioElement = ref<HTMLAudioElement | null>(null);
let attachedVideoTrackId: string | null = null;
let attachedAudioTrackId: string | null = null;

const hasActiveVideo = computed<boolean>(() =>
  Boolean(
    props.participant.videoStream &&
    (props.participant.isCameraEnabled || props.participant.isScreenShareEnabled),
  ),
);

const participantInitials = computed<string>(() => {
  const words = props.participant.displayName.trim().split(/\s+/);
  return words
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");
});

const resumeMediaPlayback = (): void => {
  if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
  if (videoElement.value && hasActiveVideo.value) {
    void videoElement.value.play().catch(() => {});
  }
  if (audioElement.value && !props.participant.isLocal && props.participant.audioStream) {
    void audioElement.value.play().catch(() => {});
  }
};

watchEffect(() => {
  if (videoElement.value) {
    const nextStream = hasActiveVideo.value ? props.participant.videoStream : null;
    const nextTrackId = nextStream?.getVideoTracks()[0]?.id ?? null;
    if (nextTrackId !== attachedVideoTrackId) {
      attachedVideoTrackId = nextTrackId;
      videoElement.value.srcObject = nextStream;
      if (nextStream) void videoElement.value.play().catch(() => {});
    }
  }
  if (audioElement.value && !props.participant.isLocal) {
    const nextAudioStream = props.participant.audioStream;
    const nextAudioTrackId = nextAudioStream?.getAudioTracks()[0]?.id ?? null;
    if (nextAudioTrackId !== attachedAudioTrackId) {
      attachedAudioTrackId = nextAudioTrackId;
      audioElement.value.srcObject = nextAudioStream;
      if (nextAudioStream) void audioElement.value.play().catch(() => {});
    }
  }
});

onMounted(() => {
  document.addEventListener("visibilitychange", resumeMediaPlayback);
  window.addEventListener("focus", resumeMediaPlayback);
});

onBeforeUnmount(() => {
  document.removeEventListener("visibilitychange", resumeMediaPlayback);
  window.removeEventListener("focus", resumeMediaPlayback);
});
</script>

<template>
  <div
    :class="
      cn(
        'relative flex size-full min-h-52 items-center justify-center overflow-hidden rounded-2xl border border-vela-border bg-vela-surface',
        props.isFeatured && 'min-h-88',
      )
    "
  >
    <video
      v-show="hasActiveVideo"
      ref="videoElement"
      autoplay
      playsinline
      :muted="props.participant.isLocal"
      :class="
        cn(
          'size-full object-cover',
          props.participant.isLocal && !props.participant.isScreenShareEnabled && '-scale-x-100',
        )
      "
    />

    <audio v-if="!props.participant.isLocal" ref="audioElement" autoplay />

    <div v-if="!hasActiveVideo" class="flex-center flex-col gap-3">
      <div
        class="flex-center size-20 rounded-full bg-vela-surface-elevated text-2xl font-bold text-vela-text"
      >
        {{ participantInitials || "VM" }}
      </div>
      <span class="regular-14 text-vela-text-muted">Camera is off</span>
    </div>

    <div
      class="absolute bottom-3 left-3 flex items-center gap-2 rounded-lg bg-black/65 px-3 py-1.5 text-xs font-medium text-vela-text backdrop-blur-xs"
    >
      <span>{{ props.participant.displayName }}</span>
      <span v-if="props.participant.isLocal" class="text-vela-text-muted">(You)</span>
      <MonitorUp v-if="props.participant.isScreenShareEnabled" class="size-3.5 text-vela-primary" />
      <MicOff v-if="!props.participant.isMicrophoneEnabled" class="size-3.5 text-vela-danger" />
    </div>
  </div>
</template>
