<script setup lang="ts">
import { ref } from "vue";
import { ArrowLeft, Check, Copy, Mic, MicOff, Video, VideoOff } from "lucide-vue-next";
import { copyToClipboardWithFeedback } from "@utils/clipboard";
import { cn } from "@utils/cn";
import { useCameraPreview } from "@viewmodels/use-camera-preview";

/** Defines properties for the AlignUI-styled pre-call lobby and hardware preview. */
export interface MeetingSetupProps {
  roomName: string;
  isMicrophoneEnabled: boolean;
  isCameraEnabled: boolean;
  isConnecting: boolean;
  errorMessage: string | null;
}

const props = defineProps<MeetingSetupProps>();
const emit = defineEmits<{ toggleMicrophone: []; toggleCamera: []; joinMeeting: [] }>();

const previewVideo = ref<HTMLVideoElement | null>(null);
const hasCopied = ref<boolean>(false);
const { stopPreviewStream } = useCameraPreview(previewVideo, () => props.isCameraEnabled);

const handleCopyRoomLink = async (): Promise<void> => {
  const roomUrl = `${window.location.origin}/meeting/${props.roomName}`;
  if (await copyToClipboardWithFeedback(roomUrl, "Room invite link copied!")) {
    hasCopied.value = true;
    setTimeout(() => (hasCopied.value = false), 2_000);
  }
};

const handleJoinClick = (): void => {
  stopPreviewStream();
  emit("joinMeeting");
};
</script>

<template>
  <div class="flex min-h-screen flex-col bg-vela-canvas text-vela-text">
    <header class="flex-between h-16 border-b border-vela-border px-6 lg:px-10">
      <NuxtLink
        to="/"
        class="inline-flex items-center gap-2 text-xs font-medium text-vela-text-muted transition-colors hover:text-vela-text"
      >
        <ArrowLeft class="size-4" />
        <span>Back to Overview</span>
      </NuxtLink>

      <button
        type="button"
        class="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-vela-border bg-vela-surface-elevated px-3 py-1 font-mono text-xs text-vela-text transition-colors hover:border-vela-primary/40"
        @click="handleCopyRoomLink"
      >
        <span>{{ props.roomName.toUpperCase() }}</span>
        <Check v-if="hasCopied" class="size-3.5 text-vela-primary" />
        <Copy v-else class="size-3.5 text-vela-text-subtle" />
      </button>
    </header>

    <section class="flex-center flex-1 px-5 py-10">
      <div
        class="grid w-full max-w-5xl grid-cols-1 overflow-hidden rounded-2xl border border-vela-border bg-vela-surface shadow-xs lg:grid-cols-12"
      >
        <div class="p-5 lg:col-span-7">
          <div class="relative aspect-video w-full overflow-hidden rounded-xl bg-[#111318]">
            <video
              v-show="props.isCameraEnabled"
              ref="previewVideo"
              autoplay
              playsinline
              muted
              class="size-full -scale-x-100 object-cover"
            />
            <div
              v-if="!props.isCameraEnabled"
              class="flex-center size-full flex-col gap-2.5 text-white/60"
            >
              <div class="flex-center size-14 rounded-full bg-white/10">
                <VideoOff class="size-6" />
              </div>
              <span class="text-xs font-medium">Camera is turned off</span>
            </div>

            <div
              class="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2.5 rounded-full bg-black/55 p-1.5 backdrop-blur-md"
            >
              <button
                type="button"
                :aria-label="props.isMicrophoneEnabled ? 'Mute microphone' : 'Unmute microphone'"
                :class="
                  cn(
                    'flex-center size-10 cursor-pointer rounded-full text-white transition-colors',
                    props.isMicrophoneEnabled
                      ? 'bg-white/15 hover:bg-white/25'
                      : 'bg-vela-danger hover:bg-vela-danger/90',
                  )
                "
                @click="emit('toggleMicrophone')"
              >
                <Mic v-if="props.isMicrophoneEnabled" class="size-4.5" />
                <MicOff v-else class="size-4.5" />
              </button>

              <button
                type="button"
                :aria-label="props.isCameraEnabled ? 'Turn camera off' : 'Turn camera on'"
                :class="
                  cn(
                    'flex-center size-10 cursor-pointer rounded-full text-white transition-colors',
                    props.isCameraEnabled
                      ? 'bg-white/15 hover:bg-white/25'
                      : 'bg-vela-danger hover:bg-vela-danger/90',
                  )
                "
                @click="emit('toggleCamera')"
              >
                <Video v-if="props.isCameraEnabled" class="size-4.5" />
                <VideoOff v-else class="size-4.5" />
              </button>
            </div>
          </div>
        </div>

        <aside
          class="flex flex-col justify-between gap-6 border-t border-vela-border p-6 lg:col-span-5 lg:border-t-0 lg:border-l"
        >
          <div class="flex flex-col gap-5">
            <div>
              <span
                class="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 font-mono text-[11px] font-medium text-emerald-700 uppercase"
              >
                <span class="size-1.5 rounded-full bg-vela-primary" />
                Pre-Join Lobby
              </span>
              <h1 class="mt-3 text-xl font-semibold tracking-tight text-vela-text">
                Ready to join?
              </h1>
              <p class="mt-1 text-xs text-vela-text-muted">
                Verify your microphone and camera before entering the live room.
              </p>
            </div>

            <div class="flex flex-col gap-2.5 border-y border-vela-border py-4 text-xs">
              <div class="flex-between">
                <span class="text-vela-text-muted">Room ID</span>
                <span class="font-mono font-medium text-vela-text">
                  {{ props.roomName.toUpperCase() }}
                </span>
              </div>
              <div class="flex-between">
                <span class="text-vela-text-muted">Microphone</span>
                <span :class="props.isMicrophoneEnabled ? 'text-vela-primary' : 'text-vela-danger'">
                  {{ props.isMicrophoneEnabled ? "Enabled" : "Muted" }}
                </span>
              </div>
              <div class="flex-between">
                <span class="text-vela-text-muted">Camera</span>
                <span :class="props.isCameraEnabled ? 'text-vela-primary' : 'text-vela-danger'">
                  {{ props.isCameraEnabled ? "Enabled" : "Off" }}
                </span>
              </div>
            </div>

            <p v-if="props.errorMessage" class="text-xs text-vela-danger">
              {{ props.errorMessage }}
            </p>
          </div>

          <div class="flex flex-col gap-2.5">
            <button
              type="button"
              :disabled="props.isConnecting"
              class="w-full cursor-pointer rounded-full bg-vela-primary py-2.5 text-sm font-medium text-white transition-colors hover:bg-vela-primary-hover disabled:opacity-60"
              @click="handleJoinClick"
            >
              {{ props.isConnecting ? "Connecting..." : "Join Meeting Now" }}
            </button>
            <NuxtLink
              to="/"
              class="w-full rounded-full border border-vela-border py-2 text-center text-xs font-medium text-vela-text-muted transition-colors hover:bg-vela-surface-elevated hover:text-vela-text"
            >
              Cancel &amp; Return
            </NuxtLink>
          </div>
        </aside>
      </div>
    </section>
  </div>
</template>
