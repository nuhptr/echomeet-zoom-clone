<script setup lang="ts">
import { storeToRefs } from "pinia";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-vue-next";
import { useToastStore, type ToastTone } from "@stores/toast";
import { cn } from "@utils/cn";

const toastStore = useToastStore();
const { toasts } = storeToRefs(toastStore);

const toneClasses = (tone: ToastTone): string => {
  if (tone === "success") return "border-emerald-200 bg-white text-neutral-900";
  if (tone === "error") return "border-red-200 bg-white text-neutral-900";
  return "border-neutral-200 bg-white text-neutral-900";
};
</script>

<template>
  <Teleport to="body">
    <div
      aria-live="polite"
      class="pointer-events-none fixed right-5 bottom-5 z-60 flex max-w-sm flex-col gap-2"
    >
      <div
        v-for="toast in toasts"
        :key="toast.id"
        :class="
          cn(
            'pointer-events-auto flex items-center gap-2.5 rounded-full border px-4 py-2.5 text-xs font-medium shadow-lg',
            toneClasses(toast.tone),
          )
        "
      >
        <CheckCircle2 v-if="toast.tone === 'success'" class="size-4 shrink-0 text-[#1fc16b]" />
        <AlertCircle v-else-if="toast.tone === 'error'" class="size-4 shrink-0 text-[#fb3748]" />
        <Info v-else class="size-4 shrink-0 text-neutral-500" />
        <span class="flex-1">{{ toast.message }}</span>
        <button
          type="button"
          aria-label="Dismiss notification"
          class="cursor-pointer text-neutral-400 transition-colors hover:text-neutral-700"
          @click="toastStore.dismissToast(toast.id)"
        >
          <X class="size-3.5" />
        </button>
      </div>
    </div>
  </Teleport>
</template>
