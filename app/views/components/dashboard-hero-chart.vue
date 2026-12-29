<script setup lang="ts">
import { computed, ref } from "vue";
import { RefreshCw } from "lucide-vue-next";
import type { MeetingRecord } from "@models/meeting";
import { cn } from "@utils/cn";
import { buildSessionChartGeometry, type ChartRange } from "@utils/session-chart";

/** Defines properties for the AlignUI Cryptocurrency-inspired hero chart panel. */
export interface DashboardHeroChartProps {
  formattedTime: string;
  formattedDate: string;
  meetings: MeetingRecord[];
  upcomingCount: number;
  completedCount: number;
  recordingsCount: number;
}

const props = defineProps<DashboardHeroChartProps>();
const emit = defineEmits<{ refresh: [] }>();
const activeRange = ref<ChartRange>("1W");
const activeTicker = ref<"all" | "upcoming" | "live" | "recordings">("all");

const tickerTabs = computed(() => [
  { id: "all" as const, label: "All Sessions", code: `${props.meetings.length}` },
  { id: "upcoming" as const, label: "Upcoming", code: `${props.upcomingCount}` },
  { id: "recordings" as const, label: "Recordings", code: `${props.recordingsCount}` },
]);

const scopedMeetings = computed<MeetingRecord[]>(() => {
  if (activeTicker.value === "upcoming") {
    return props.meetings.filter((item) => item.status === "upcoming" || item.status === "live");
  }
  if (activeTicker.value === "recordings") {
    return props.meetings.filter((item) => Boolean(item.recordingUrl));
  }
  return props.meetings;
});

const chartPoints = computed(() =>
  buildSessionChartGeometry(scopedMeetings.value, activeRange.value),
);
</script>

<template>
  <div class="flex flex-col justify-between lg:col-span-8 lg:border-r lg:border-vela-border">
    <div class="flex h-12 items-stretch gap-6 overflow-x-auto border-b border-vela-border px-5">
      <button
        v-for="tab in tickerTabs"
        :key="tab.id"
        type="button"
        :class="
          cn(
            'flex shrink-0 cursor-pointer items-center gap-1.5 border-b-2 text-xs font-medium transition-colors',
            activeTicker === tab.id
              ? 'border-vela-primary text-vela-text'
              : 'border-transparent text-vela-text-muted hover:text-vela-text',
          )
        "
        @click="activeTicker = tab.id"
      >
        <span>{{ tab.label }}</span>
        <span class="font-mono text-[11px] text-vela-text-subtle">({{ tab.code }})</span>
      </button>
    </div>

    <div class="flex flex-col gap-5 p-6">
      <div class="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p class="text-xs text-vela-text-muted">Live workspace clock</p>
          <div class="mt-1 flex items-center gap-2.5">
            <h1 class="text-3xl font-semibold tracking-tight text-vela-text tabular-nums">
              {{ props.formattedTime }}
            </h1>
            <span
              class="rounded-full border border-vela-border bg-vela-surface-elevated px-2.5 py-0.5 text-[11px] font-medium text-vela-text-muted"
            >
              HD LIVE
            </span>
          </div>
          <p class="mt-1 text-xs">
            <span class="font-medium text-vela-primary">+{{ props.upcomingCount }} scheduled</span>
            <span class="text-vela-text-muted"> &middot; {{ props.formattedDate }}</span>
          </p>
        </div>

        <div class="flex items-center gap-1 rounded-lg bg-vela-surface-elevated p-1">
          <button
            v-for="range in ['1D', '1W', '1M', 'ALL'] as const"
            :key="range"
            type="button"
            :class="
              cn(
                'cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
                activeRange === range
                  ? 'bg-vela-surface text-vela-text shadow-2xs'
                  : 'text-vela-text-muted hover:text-vela-text',
              )
            "
            @click="activeRange = range"
          >
            {{ range }}
          </button>
        </div>
      </div>

      <div class="relative h-44 w-full">
        <svg viewBox="0 0 600 160" class="size-full overflow-visible" preserveAspectRatio="none">
          <line
            x1="0"
            :y1="chartPoints.endY"
            x2="600"
            :y2="chartPoints.endY"
            stroke="#ebebeb"
            stroke-dasharray="4 4"
          />
          <polyline
            fill="none"
            stroke="#1fc16b"
            stroke-width="2"
            stroke-linejoin="round"
            :points="chartPoints.polyline"
          />
          <circle :cx="chartPoints.endX" :cy="chartPoints.endY" r="4" fill="#1fc16b" />
        </svg>
        <div
          class="absolute top-6 right-4 rounded-xl border border-vela-border bg-vela-surface px-3 py-2 font-mono text-xs shadow-sm"
        >
          <p class="font-semibold text-vela-text">{{ scopedMeetings.length }} Sessions</p>
          <p class="text-[11px] text-vela-text-subtle">{{ props.recordingsCount }} recorded</p>
        </div>
      </div>
    </div>

    <div
      class="flex-between min-h-11 flex-wrap gap-3 border-t border-vela-border px-6 py-2.5 text-xs text-vela-text-muted lg:h-11"
    >
      <div class="flex flex-wrap items-center gap-4">
        <span>
          Upcoming <strong class="font-medium text-vela-text">{{ props.upcomingCount }}</strong>
        </span>
        <span>
          Completed <strong class="font-medium text-vela-text">{{ props.completedCount }}</strong>
        </span>
        <span>
          Recordings <strong class="font-medium text-vela-text">{{ props.recordingsCount }}</strong>
        </span>
      </div>
      <button
        type="button"
        class="inline-flex cursor-pointer items-center gap-1.5 text-vela-text-muted transition-colors hover:text-vela-text"
        @click="emit('refresh')"
      >
        <RefreshCw class="size-3.5" />
        <span>Refresh</span>
      </button>
    </div>
  </div>
</template>
