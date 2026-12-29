<script setup lang="ts">
import { ref } from "vue";
import { ArrowUpRight, Sparkles, X } from "lucide-vue-next";

const emit = defineEmits<{ startQuickCall: [] }>();
const isVisible = ref<boolean>(true);
</script>

<template>
  <div
    v-if="isVisible"
    class="relative flex h-9 w-full items-center justify-center border-b border-vela-border bg-vela-surface-elevated px-10 text-xs"
  >
    <div class="flex items-center gap-2 text-vela-text-muted">
      <Sparkles class="size-3.5 text-vela-primary" />
      <span class="truncate">HD video rooms &amp; cloud recordings ready</span>
      <span class="text-vela-text-subtle">&middot;</span>
      <button
        type="button"
        class="inline-flex cursor-pointer items-center gap-0.5 font-medium text-vela-primary hover:underline"
        @click="emit('startQuickCall')"
      >
        <span>Start instant call</span>
        <ArrowUpRight class="size-3.5" />
      </button>
    </div>

    <button
      type="button"
      aria-label="Dismiss announcement"
      class="absolute right-4 cursor-pointer text-vela-text-subtle transition-colors hover:text-vela-text"
      @click="isVisible = false"
    >
      <X class="size-3.5" />
    </button>
  </div>
</template>
