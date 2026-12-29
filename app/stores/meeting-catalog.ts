import { computed, ref } from "vue";
import { defineStore } from "pinia";
import type { CreateMeetingInput, MeetingRecord } from "@models/meeting";
import { getStoreDependencies } from "@stores/store-dependencies";
import { extractErrorMessage } from "@utils/error-message";

/**
 * Pinia store managing the shared VelaMeet meeting catalog across dashboard,
 * upcoming, previous, and recordings routes with synchronized mutations.
 */
export const useMeetingCatalogStore = defineStore("meeting-catalog", () => {
  const meetings = ref<MeetingRecord[]>([]);
  const searchQuery = ref<string>("");
  const isLoading = ref<boolean>(false);
  const hasLoaded = ref<boolean>(false);
  const errorMessage = ref<string | null>(null);

  const matchesSearch = (meetingItem: MeetingRecord): boolean => {
    const query = searchQuery.value.trim().toLowerCase();
    if (!query) return true;
    return (
      meetingItem.title.toLowerCase().includes(query) ||
      meetingItem.description.toLowerCase().includes(query) ||
      meetingItem.roomName.toLowerCase().includes(query) ||
      meetingItem.hostDisplayName.toLowerCase().includes(query)
    );
  };

  const upcomingMeetings = computed<MeetingRecord[]>(() =>
    meetings.value.filter(
      (meetingItem) =>
        (meetingItem.status === "upcoming" || meetingItem.status === "live") &&
        matchesSearch(meetingItem),
    ),
  );

  const previousMeetings = computed<MeetingRecord[]>(() =>
    meetings.value.filter(
      (meetingItem) => meetingItem.status === "ended" && matchesSearch(meetingItem),
    ),
  );

  const recordedMeetings = computed<MeetingRecord[]>(() =>
    meetings.value.filter(
      (meetingItem) => Boolean(meetingItem.recordingUrl) && matchesSearch(meetingItem),
    ),
  );

  /** Loads all meetings owned by the current user from the injected repository port. */
  const fetchMeetings = async (forceRefresh = false): Promise<void> => {
    if (hasLoaded.value && !forceRefresh) return;
    isLoading.value = true;
    errorMessage.value = null;

    try {
      const { meetingRepository } = getStoreDependencies();
      meetings.value = await meetingRepository.listMeetings();
      hasLoaded.value = true;
    } catch (caughtError: unknown) {
      errorMessage.value = extractErrorMessage(caughtError, "Unable to load meetings.");
    } finally {
      isLoading.value = false;
    }
  };

  /** Creates a new meeting and prepends it to the reactive Pinia catalog. */
  const createMeeting = async (payload: CreateMeetingInput): Promise<MeetingRecord> => {
    const { meetingRepository } = getStoreDependencies();
    const createdRecord = await meetingRepository.createMeeting(payload);
    meetings.value = [createdRecord, ...meetings.value];
    return createdRecord;
  };

  /** Ends a meeting on the server and transitions its cached status to `ended`. */
  const endMeeting = async (meetingIdentifier: string): Promise<void> => {
    const { meetingRepository } = getStoreDependencies();
    await meetingRepository.endMeeting(meetingIdentifier);
    meetings.value = meetings.value.map((meetingItem) =>
      meetingItem.identifier === meetingIdentifier || meetingItem.roomName === meetingIdentifier
        ? { ...meetingItem, status: "ended" }
        : meetingItem,
    );
  };

  /** Inserts or replaces a meeting record in the reactive Pinia catalog. */
  const upsertMeeting = (updatedRecord: MeetingRecord): void => {
    const exists = meetings.value.some((item) => item.identifier === updatedRecord.identifier);
    meetings.value = exists
      ? meetings.value.map((item) =>
          item.identifier === updatedRecord.identifier ? updatedRecord : item,
        )
      : [updatedRecord, ...meetings.value];
  };

  return {
    meetings,
    searchQuery,
    isLoading,
    hasLoaded,
    errorMessage,
    upcomingMeetings,
    previousMeetings,
    recordedMeetings,
    fetchMeetings,
    createMeeting,
    endMeeting,
    upsertMeeting,
  };
});
