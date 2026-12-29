<script setup lang="ts">
import { useRoute } from "vue-router";
import { CalendarClock, Disc, DoorOpen, History, LayoutDashboard } from "lucide-vue-next";
import { cn } from "@utils/cn";

const emit = defineEmits<{ navigate: [] }>();
const currentRoute = useRoute();

const navigationItems = [
  { label: "Dashboard", routePath: "/", icon: LayoutDashboard },
  { label: "Upcoming", routePath: "/upcoming", icon: CalendarClock },
  { label: "Previous", routePath: "/previous", icon: History },
  { label: "Recordings", routePath: "/recordings", icon: Disc },
  { label: "Personal Room", routePath: "/personal-room", icon: DoorOpen },
];

const isRouteActive = (routePath: string): boolean =>
  routePath === "/" ? currentRoute.path === "/" : currentRoute.path.startsWith(routePath);
</script>

<template>
  <nav aria-label="Primary navigation" class="flex flex-col gap-1">
    <NuxtLink
      v-for="item in navigationItems"
      :key="item.routePath"
      :to="item.routePath"
      :class="
        cn(
          'relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
          isRouteActive(item.routePath)
            ? 'bg-vela-surface-elevated text-vela-text'
            : 'text-vela-text-muted hover:bg-vela-surface-elevated/70 hover:text-vela-text',
        )
      "
      @click="emit('navigate')"
    >
      <span
        v-if="isRouteActive(item.routePath)"
        class="absolute top-1.5 bottom-1.5 left-0 w-1 rounded-r-full bg-vela-primary"
      />
      <component
        :is="item.icon"
        :class="
          cn(
            'size-4.5 shrink-0',
            isRouteActive(item.routePath) ? 'text-vela-primary' : 'text-vela-text-subtle',
          )
        "
      />
      <span>{{ item.label }}</span>
    </NuxtLink>
  </nav>
</template>
