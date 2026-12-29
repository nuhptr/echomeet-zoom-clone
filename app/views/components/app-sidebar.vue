<script setup lang="ts">
import { X } from "lucide-vue-next";
import AppSidebarNav from "@views/components/app-sidebar-nav.vue";

/** Defines properties for the mobile navigation drawer. */
export interface AppSidebarProps {
  isMobileOpen?: boolean;
}

const props = withDefaults(defineProps<AppSidebarProps>(), { isMobileOpen: false });
const emit = defineEmits<{ closeMobile: [] }>();
</script>

<template>
  <Teleport to="body">
    <div
      v-if="props.isMobileOpen"
      class="fixed inset-0 z-40 flex bg-black/40 backdrop-blur-xs md:hidden"
      @click.self="emit('closeMobile')"
    >
      <aside
        class="flex h-full w-72 flex-col gap-5 border-r border-vela-border bg-vela-surface p-5"
      >
        <div class="flex-between">
          <span class="text-sm font-semibold text-vela-text">VelaMeet</span>
          <button
            type="button"
            aria-label="Close navigation"
            class="flex-center size-8 cursor-pointer rounded-lg text-vela-text-muted hover:bg-vela-surface-elevated"
            @click="emit('closeMobile')"
          >
            <X class="size-4.5" />
          </button>
        </div>
        <AppSidebarNav @navigate="emit('closeMobile')" />
      </aside>
    </div>
  </Teleport>
</template>
