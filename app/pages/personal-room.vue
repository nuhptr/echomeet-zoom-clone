<script setup lang="ts">
import { computed, ref } from "vue";
import { Check, Copy, DoorOpen, Video } from "lucide-vue-next";
import { copyToClipboardWithFeedback } from "@utils/clipboard";
import { useRequireAuth } from "@viewmodels/use-require-auth";

useRequireAuth();
const { user } = useUser();
const runtimeConfig = useRuntimeConfig();
const hasCopiedLink = ref<boolean>(false);

const personalRoomId = computed<string>(() => user.value?.id ?? "personal-room");
const topicLabel = computed<string>(() => {
  const fullName = user.value?.fullName || user.value?.username;
  return fullName ? `${fullName}'s Personal Room` : "Personal Room";
});

const inviteLink = computed<string>(
  () => `${runtimeConfig.public.appUrl}/meeting/${personalRoomId.value}`,
);

const handleCopyInviteLink = async (): Promise<void> => {
  if (await copyToClipboardWithFeedback(inviteLink.value, "Personal room invitation copied!")) {
    hasCopiedLink.value = true;
    setTimeout(() => {
      hasCopiedLink.value = false;
    }, 2_000);
  }
};

const handleStartPersonalRoom = async (): Promise<void> => {
  await navigateTo(`/meeting/${encodeURIComponent(personalRoomId.value)}`);
};
</script>

<template>
  <section class="flex flex-col gap-6">
    <div class="flex-between border-b border-vela-border pb-4">
      <div class="flex items-center gap-2.5">
        <h1 class="text-xl font-semibold tracking-tight text-vela-text">Personal Room</h1>
        <span
          class="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 font-mono text-[11px] font-medium text-emerald-700 uppercase"
        >
          <span class="size-1.5 rounded-full bg-vela-primary" />
          Always Ready
        </span>
      </div>
    </div>

    <div
      class="grid grid-cols-1 overflow-hidden rounded-2xl border border-vela-border bg-vela-surface lg:grid-cols-12"
    >
      <div class="flex flex-col divide-y divide-vela-border lg:col-span-8 lg:border-r">
        <div class="flex items-center gap-3 p-6">
          <div
            class="flex-center size-10 rounded-xl border border-vela-border bg-vela-surface-elevated text-vela-primary"
          >
            <DoorOpen class="size-5" />
          </div>
          <div>
            <p class="text-xs text-vela-text-muted">Room Topic</p>
            <h2 class="text-base font-semibold text-vela-text">{{ topicLabel }}</h2>
          </div>
        </div>

        <div class="flex flex-col gap-1 px-6 py-4">
          <span class="text-xs text-vela-text-muted">Meeting ID</span>
          <p class="font-mono text-sm text-vela-text break-all">{{ personalRoomId }}</p>
        </div>

        <div class="flex flex-col gap-1 px-6 py-4">
          <span class="text-xs text-vela-text-muted">Invite URL</span>
          <p class="font-mono text-sm text-vela-primary break-all">{{ inviteLink }}</p>
        </div>
      </div>

      <aside class="flex flex-col justify-between gap-6 p-6 lg:col-span-4">
        <div class="flex flex-col gap-2 text-xs text-vela-text-muted">
          <div class="flex-between">
            <span>Video Quality</span>
            <span class="font-mono text-vela-text">HD 1080p</span>
          </div>
          <div class="flex-between">
            <span>Access Control</span>
            <span class="font-mono text-vela-text">Verified Only</span>
          </div>
        </div>

        <div class="flex flex-col gap-2.5">
          <button
            type="button"
            class="flex-center w-full cursor-pointer gap-2 rounded-full bg-vela-primary px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-vela-primary-hover"
            @click="handleStartPersonalRoom"
          >
            <Video class="size-4" />
            <span>Start Personal Room</span>
          </button>

          <button
            type="button"
            class="flex-center w-full cursor-pointer gap-2 rounded-full border border-vela-border bg-vela-surface px-5 py-2.5 text-sm font-medium text-vela-text transition-colors hover:bg-vela-surface-elevated"
            @click="handleCopyInviteLink"
          >
            <Check v-if="hasCopiedLink" class="size-4 text-vela-primary" />
            <Copy v-else class="size-4 text-vela-text-muted" />
            <span>{{ hasCopiedLink ? "Invitation Copied" : "Copy Invitation Link" }}</span>
          </button>
        </div>
      </aside>
    </div>
  </section>
</template>
