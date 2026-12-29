<script setup lang="ts">
import { onBeforeUnmount, watch } from "vue";
import { X } from "lucide-vue-next";

/** Defines properties for the reusable VelaMeet accessible modal dialog. */
export interface MeetingModalProps {
  isOpen: boolean;
  title: string;
  description?: string;
  confirmLabel?: string;
  isSubmitting?: boolean;
}

const props = withDefaults(defineProps<MeetingModalProps>(), {
  description: "",
  confirmLabel: "Continue",
  isSubmitting: false,
});

const emit = defineEmits<{ close: []; confirm: [] }>();

const handleKeydown = (keyboardEvent: KeyboardEvent): void => {
  if (keyboardEvent.key === "Escape" && props.isOpen) emit("close");
};

watch(
  () => props.isOpen,
  (isVisible) => {
    if (typeof window === "undefined") return;
    const action = isVisible ? window.addEventListener : window.removeEventListener;
    action("keydown", handleKeydown);
  },
  { immediate: true },
);

onBeforeUnmount(() => {
  if (typeof window !== "undefined") window.removeEventListener("keydown", handleKeydown);
});
</script>

<template>
  <Teleport to="body">
    <div
      v-if="props.isOpen"
      class="flex-center fixed inset-0 z-50 bg-black/70 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      :aria-label="props.title"
      @click.self="emit('close')"
    >
      <div
        class="flex w-full max-w-md flex-col gap-5 rounded-2xl border border-vela-border bg-vela-surface p-6 shadow-2xl"
      >
        <div class="flex-between gap-4">
          <h2 class="bold-20 text-vela-text">{{ props.title }}</h2>
          <button
            type="button"
            aria-label="Close modal"
            class="flex-center size-8 cursor-pointer rounded-lg text-vela-text-muted transition-colors hover:bg-vela-surface-elevated hover:text-vela-text"
            @click="emit('close')"
          >
            <X class="size-5" />
          </button>
        </div>

        <p v-if="props.description" class="regular-14 text-vela-text-muted">
          {{ props.description }}
        </p>
        <slot />

        <div class="flex-end gap-3 pt-1">
          <button
            type="button"
            class="medium-14 cursor-pointer rounded-lg border border-vela-border px-4 py-2.5 text-vela-text-muted transition-colors hover:bg-vela-surface-elevated"
            @click="emit('close')"
          >
            Cancel
          </button>
          <button
            type="button"
            :disabled="props.isSubmitting"
            class="medium-14 cursor-pointer rounded-lg bg-vela-primary px-5 py-2.5 text-white transition-colors hover:bg-vela-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
            @click="emit('confirm')"
          >
            {{ props.isSubmitting ? "Working..." : props.confirmLabel }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>
