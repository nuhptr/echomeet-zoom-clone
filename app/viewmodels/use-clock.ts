import { onBeforeUnmount, onMounted, ref, type Ref } from "vue";

/**
 * Exposes reactive formatted time and date strings for the dashboard hero banner.
 */
export interface ClockViewModel {
  formattedTime: Ref<string>;
  formattedDate: Ref<string>;
}

function formatCurrentTime(currentDate: Date): string {
  return currentDate.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatCurrentDate(currentDate: Date): string {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "full" }).format(currentDate);
}

/**
 * Provides a live-updating clock composable formatted for the VelaMeet dashboard hero.
 */
export function useClock(): ClockViewModel {
  const initialDate = new Date();
  const formattedTime = ref<string>(formatCurrentTime(initialDate));
  const formattedDate = ref<string>(formatCurrentDate(initialDate));
  let intervalHandle: ReturnType<typeof setInterval> | null = null;

  const updateClock = (): void => {
    const currentDate = new Date();
    formattedTime.value = formatCurrentTime(currentDate);
    formattedDate.value = formatCurrentDate(currentDate);
  };

  onMounted(() => {
    updateClock();
    intervalHandle = setInterval(updateClock, 15_000);
  });

  onBeforeUnmount(() => {
    if (intervalHandle !== null) {
      clearInterval(intervalHandle);
    }
  });

  return { formattedTime, formattedDate };
}
