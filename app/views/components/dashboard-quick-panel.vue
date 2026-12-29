<script setup lang="ts">
import { ref } from "vue";
import { ArrowDown, Video } from "lucide-vue-next";
import { useDashboardActions } from "@viewmodels/use-dashboard-actions";
import { cn } from "@utils/cn";

type QuickTabMode = "instant" | "schedule" | "join";

const dashboard = useDashboardActions();
const activeTab = ref<QuickTabMode>("instant");

const handleSubmit = async (): Promise<void> => {
  dashboard.openModal(activeTab.value);
  await dashboard.confirmModalAction();
};

const tabs: { id: QuickTabMode; label: string }[] = [
  { id: "instant", label: "Instant" },
  { id: "schedule", label: "Schedule" },
  { id: "join", label: "Join" },
];
</script>

<template>
  <aside class="flex flex-col justify-between lg:col-span-4">
    <div class="flex-between h-12 border-b border-vela-border px-5">
      <div class="flex items-center gap-1">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          type="button"
          :class="
            cn(
              'cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-colors',
              activeTab === tab.id
                ? 'bg-vela-surface-elevated text-vela-text'
                : 'text-vela-text-muted hover:text-vela-text',
            )
          "
          @click="activeTab = tab.id"
        >
          {{ tab.label }}
        </button>
      </div>
      <Video class="size-4 text-vela-text-subtle" />
    </div>

    <form class="flex flex-1 flex-col justify-between gap-4 p-5" @submit.prevent="handleSubmit">
      <div
        class="relative flex flex-col divide-y divide-vela-border rounded-xl border border-vela-border"
      >
        <div class="flex flex-col gap-1.5 p-4">
          <span class="text-xs text-vela-text-muted">
            {{ activeTab === "join" ? "Meeting URL or Room ID" : "Session title" }}
          </span>
          <input
            v-if="activeTab === 'join'"
            v-model="dashboard.joinRoomInput.value"
            type="text"
            placeholder="vela-b7e2db4d"
            class="w-full bg-transparent font-mono text-base font-medium text-vela-text outline-none placeholder:text-vela-text-subtle"
          />
          <input
            v-else
            v-model="dashboard.meetingTitle.value"
            type="text"
            placeholder="Weekly Product Sync"
            class="w-full bg-transparent text-base font-medium text-vela-text outline-none placeholder:text-vela-text-subtle"
          />
        </div>

        <div
          v-if="activeTab !== 'join'"
          class="flex-center pointer-events-none absolute top-1/2 left-1/2 size-7 -translate-x-1/2 -translate-y-1/2 rounded-full border border-vela-border bg-vela-surface text-vela-text-muted"
        >
          <ArrowDown class="size-3.5" />
        </div>

        <div v-if="activeTab === 'schedule'" class="flex flex-col gap-1.5 p-4">
          <span class="text-xs text-vela-text-muted">Scheduled date &amp; time</span>
          <input
            v-model="dashboard.scheduledDateTime.value"
            type="datetime-local"
            class="w-full bg-transparent font-mono text-sm text-vela-text outline-none"
          />
        </div>

        <div v-else-if="activeTab === 'instant'" class="flex flex-col gap-1.5 p-4">
          <span class="text-xs text-vela-text-muted">Agenda (optional)</span>
          <input
            v-model="dashboard.meetingDescription.value"
            type="text"
            placeholder="Quick design review"
            class="w-full bg-transparent text-sm text-vela-text outline-none placeholder:text-vela-text-subtle"
          />
        </div>
      </div>

      <div class="flex flex-col gap-2 text-xs text-vela-text-muted">
        <div class="flex-between">
          <span>Video Quality</span>
          <span class="font-mono text-vela-text">HD 1080p</span>
        </div>
        <div class="flex-between">
          <span>Cloud Recording</span>
          <span class="font-mono text-vela-text">Ready</span>
        </div>
      </div>

      <p v-if="dashboard.errorMessage.value" class="text-xs text-vela-danger">
        {{ dashboard.errorMessage.value }}
      </p>

      <button
        type="submit"
        :disabled="dashboard.isSubmitting.value"
        class="w-full cursor-pointer rounded-full bg-vela-primary py-2.5 text-sm font-medium text-white transition-colors hover:bg-vela-primary-hover disabled:opacity-60"
      >
        {{
          dashboard.isSubmitting.value
            ? "Connecting..."
            : activeTab === "instant"
              ? "Start Instant Meeting"
              : activeTab === "schedule"
                ? "Schedule Meeting"
                : "Join Meeting Room"
        }}
      </button>
    </form>

    <div
      class="flex-center h-11 border-t border-vela-border px-5 text-center text-[11px] text-vela-text-subtle"
    >
      Encrypted video meetings &middot; VelaMeet
    </div>
  </aside>
</template>
