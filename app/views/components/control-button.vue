<script setup lang="ts">
import { cn } from "@utils/cn";

/** Defines properties for a circular or pill-shaped call control button. */
export interface ControlButtonProps {
  label: string;
  tone?: "neutral" | "active" | "danger";
  isPill?: boolean;
  disabled?: boolean;
}

const props = withDefaults(defineProps<ControlButtonProps>(), {
  tone: "neutral",
  isPill: false,
  disabled: false,
});

const emit = defineEmits<{ activate: [] }>();

const toneClasses: Record<"neutral" | "active" | "danger", string> = {
  neutral: "bg-vela-surface-elevated text-white hover:bg-vela-border",
  active: "bg-vela-primary text-white hover:bg-vela-primary-hover",
  danger: "bg-vela-danger text-white hover:opacity-90",
};
</script>

<template>
  <button
    type="button"
    :title="props.label"
    :aria-label="props.label"
    :disabled="props.disabled"
    :class="
      cn(
        'flex-center h-11 cursor-pointer gap-2 rounded-full text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-vela-primary focus-visible:ring-offset-2 focus-visible:ring-offset-vela-surface disabled:cursor-not-allowed disabled:opacity-50',
        props.isPill ? 'px-4' : 'w-11',
        toneClasses[props.tone],
      )
    "
    @click="emit('activate')"
  >
    <slot />
  </button>
</template>
