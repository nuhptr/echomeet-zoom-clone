import { watch, type ComputedRef, type Ref } from "vue";
import { storeToRefs } from "pinia";
import type { MeetingRecord } from "@models/meeting";
import { useMeetingCatalogStore } from "@stores/meeting-catalog";

/**
 * Exposes reactive Pinia-backed meeting lists and loading state for catalog pages.
 */
export interface MeetingListViewModel {
  upcomingMeetings: ComputedRef<MeetingRecord[]>;
  previousMeetings: ComputedRef<MeetingRecord[]>;
  recordedMeetings: ComputedRef<MeetingRecord[]>;
  isLoading: Ref<boolean>;
  errorMessage: Ref<string | null>;
  refreshMeetings: () => Promise<void>;
}

/**
 * Connects meeting catalog views to the shared Pinia `meeting-catalog` store
 * and only fetches meetings once the Clerk session is authenticated.
 */
export function useMeetingList(): MeetingListViewModel {
  const { isLoaded, isSignedIn } = useAuth();
  const meetingCatalogStore = useMeetingCatalogStore();
  const { upcomingMeetings, previousMeetings, recordedMeetings, isLoading, errorMessage } =
    storeToRefs(meetingCatalogStore);

  watch(
    [isLoaded, isSignedIn],
    ([authReady, signedIn]) => {
      if (!authReady) return;
      if (!signedIn) {
        void navigateTo("/sign-in");
        return;
      }
      void meetingCatalogStore.fetchMeetings();
    },
    { immediate: true },
  );

  return {
    upcomingMeetings,
    previousMeetings,
    recordedMeetings,
    isLoading,
    errorMessage,
    refreshMeetings: () => meetingCatalogStore.fetchMeetings(true),
  };
}
