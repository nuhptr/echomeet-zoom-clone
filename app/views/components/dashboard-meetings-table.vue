<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { Disc, History, Video } from "lucide-vue-next";
import type { MeetingRecord } from "@models/meeting";
import { cn } from "@utils/cn";
import DashboardMeetingRow from "@views/components/dashboard-meeting-row.vue";

/** Defines properties for the AlignUI Cryptocurrency-inspired compact meetings table. */
export interface DashboardMeetingsTableProps {
  meetings: MeetingRecord[];
  searchQuery: string;
  isLoading: boolean;
}

const props = defineProps<DashboardMeetingsTableProps>();
const emit = defineEmits<{ join: [roomName: string]; playRecording: [url: string] }>();

const activeTab = ref<"all" | "upcoming" | "recordings">("all");
const statusFilter = ref<"all" | "live" | "upcoming" | "ended">("all");
const density = ref<"compact" | "detailed">("compact");

watch(activeTab, () => {
  statusFilter.value = "all";
});

const tabs = [
  { id: "all" as const, label: "Meetings", icon: History },
  { id: "upcoming" as const, label: "Upcoming", icon: Video },
  { id: "recordings" as const, label: "Recordings", icon: Disc },
];

const availableStatusFilters = computed<readonly ("all" | "live" | "upcoming" | "ended")[]>(() => {
  if (activeTab.value === "upcoming") return ["all", "live", "upcoming"];
  if (activeTab.value === "recordings") return [];
  return ["all", "live", "upcoming", "ended"];
});

const filteredMeetings = computed<MeetingRecord[]>(() => {
  const query = props.searchQuery.trim().toLowerCase();
  return props.meetings.filter((item) => {
    if (activeTab.value === "upcoming" && item.status === "ended") return false;
    if (activeTab.value === "recordings" && !item.recordingUrl) return false;
    if (statusFilter.value !== "all" && item.status !== statusFilter.value) return false;
    if (!query) return true;
    return (
      item.title.toLowerCase().includes(query) ||
      item.roomName.toLowerCase().includes(query) ||
      item.hostDisplayName.toLowerCase().includes(query)
    );
  });
});
</script>

<template>
  <section class="flex flex-col gap-4">
    <div class="flex items-center gap-6 border-b border-vela-border">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        type="button"
        :class="
          cn(
            'flex cursor-pointer items-center gap-2 border-b-2 pb-3 text-sm font-medium outline-none transition-colors focus-visible:text-vela-primary',
            activeTab === tab.id
              ? 'border-vela-primary text-vela-text'
              : 'border-transparent text-vela-text-muted hover:text-vela-text',
          )
        "
        @click="activeTab = tab.id"
      >
        <component :is="tab.icon" class="size-4" />
        <span>{{ tab.label }}</span>
      </button>
    </div>

    <div class="flex-between flex-wrap gap-3">
      <div v-if="availableStatusFilters.length > 0" class="flex flex-wrap items-center gap-2">
        <button
          v-for="filterValue in availableStatusFilters"
          :key="filterValue"
          type="button"
          :class="
            cn(
              'cursor-pointer rounded-full border px-3 py-1 text-xs font-medium capitalize outline-none transition-colors focus-visible:ring-2 focus-visible:ring-vela-primary',
              statusFilter === filterValue
                ? 'border-vela-text bg-vela-text text-white'
                : 'border-vela-border bg-vela-surface text-vela-text-muted hover:text-vela-text',
            )
          "
          @click="statusFilter = filterValue"
        >
          {{ filterValue }}
        </button>
      </div>
      <span v-else class="font-mono text-xs text-vela-text-muted">
        {{ filteredMeetings.length }} saved recording(s)
      </span>

      <div
        class="flex items-center gap-1 rounded-full border border-vela-border bg-vela-surface-elevated p-0.5"
      >
        <button
          v-for="mode in ['compact', 'detailed'] as const"
          :key="mode"
          type="button"
          :class="
            cn(
              'cursor-pointer rounded-full px-3 py-1 text-xs font-medium capitalize outline-none transition-colors',
              density === mode
                ? 'bg-vela-surface text-vela-text shadow-2xs'
                : 'text-vela-text-muted',
            )
          "
          @click="density = mode"
        >
          {{ mode }}
        </button>
      </div>
    </div>

    <div class="overflow-x-auto">
      <table class="w-full min-w-2xl text-left">
        <thead>
          <tr
            class="bg-vela-surface-elevated text-[11px] font-medium tracking-wider text-vela-text-subtle uppercase"
          >
            <th class="rounded-l-xl px-4 py-2.5">Room</th>
            <th class="px-4 py-2.5">Date</th>
            <th class="px-4 py-2.5">Room ID</th>
            <th class="px-4 py-2.5">Host</th>
            <th class="px-4 py-2.5">Status</th>
            <th class="rounded-r-xl px-4 py-2.5 text-right">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-vela-border text-sm">
          <tr v-if="props.isLoading">
            <td colspan="6" class="px-4 py-10 text-center text-xs text-vela-text-muted">
              Loading meetings...
            </td>
          </tr>
          <tr v-else-if="filteredMeetings.length === 0">
            <td colspan="6" class="px-4 py-10 text-center text-xs text-vela-text-muted">
              No matching meetings found. Start or schedule one from the panel above.
            </td>
          </tr>
          <DashboardMeetingRow
            v-for="item in filteredMeetings"
            v-else
            :key="item.identifier"
            :meeting="item"
            :density="density"
            @join="emit('join', $event)"
            @play-recording="emit('playRecording', $event)"
          />
        </tbody>
      </table>
    </div>
  </section>
</template>
