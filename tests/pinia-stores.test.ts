import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import { createPinia, setActivePinia } from "pinia";
import { useDashboardModalStore } from "../app/stores/dashboard-modal";
import { useMeetingCatalogStore } from "../app/stores/meeting-catalog";
import { useMeetingRoomStore } from "../app/stores/meeting-room";
import {
  configureStoreDependencies,
  resetStoreDependencies,
} from "../app/stores/store-dependencies";
import {
  createMeetingFixture,
  createMockMeetingRepository,
  createMockVideoRoom,
} from "./helpers/store-fixtures";

describe("Pinia Stores (Catalog, Dashboard Modal, Meeting Room)", () => {
  const navigatedPaths: string[] = [];

  beforeEach(() => {
    setActivePinia(createPinia());
    navigatedPaths.length = 0;
    (globalThis as Record<string, unknown>).navigateTo = async (targetPath: string) => {
      navigatedPaths.push(targetPath);
    };
  });

  afterEach(() => resetStoreDependencies());

  it("loads, filters, creates, and ends meetings in useMeetingCatalogStore", async () => {
    const seededMeetings = [
      createMeetingFixture({ identifier: "meeting-1", roomName: "vela-one", status: "upcoming" }),
      createMeetingFixture({
        identifier: "meeting-2",
        roomName: "vela-two",
        status: "ended",
        recordingUrl: "https://convex.cloud/rec.webm",
      }),
    ];
    configureStoreDependencies({
      meetingRepository: createMockMeetingRepository({ listMeetings: async () => seededMeetings }),
    });

    const catalogStore = useMeetingCatalogStore();
    await catalogStore.fetchMeetings();
    expect(catalogStore.upcomingMeetings).toHaveLength(1);
    expect(catalogStore.previousMeetings).toHaveLength(1);
    expect(catalogStore.recordedMeetings).toHaveLength(1);

    await catalogStore.createMeeting({
      title: "Sprint",
      description: "",
      scheduledAt: "2026-12-31T09:00:00.000Z",
      isInstant: false,
    });
    expect(catalogStore.meetings).toHaveLength(3);
    await catalogStore.endMeeting("vela-one");
    expect(catalogStore.previousMeetings).toHaveLength(2);
  });

  it("validates join inputs and creates scheduled meetings in useDashboardModalStore", async () => {
    configureStoreDependencies({
      meetingRepository: createMockMeetingRepository({
        createMeeting: async (payload) =>
          createMeetingFixture({ roomName: "vela-sched01", title: payload.title }),
      }),
    });

    const modalStore = useDashboardModalStore();
    await modalStore.confirmModalAction();
    expect(modalStore.activeModal).toBeNull();

    modalStore.openModal("join");
    modalStore.joinRoomInput = "   ";
    await modalStore.confirmModalAction();
    expect(modalStore.errorMessage).toBe("Please enter a valid meeting link or room ID.");

    modalStore.joinRoomInput = "https://velameet.app/meeting/vela-room99?ref=invite";
    await modalStore.confirmModalAction();
    expect(navigatedPaths).toEqual(["/meeting/vela-room99"]);

    modalStore.openModal("schedule");
    modalStore.meetingTitle = "Design Review";
    await modalStore.confirmModalAction();
    expect(modalStore.activeModal).toBe("created");
    expect(modalStore.createdRoomName).toBe("vela-sched01");
  });

  it("joins a room, handles camera toggle errors safely, cycles layout, and leaves", async () => {
    let cameraCalls = 0;
    configureStoreDependencies({
      meetingRepository: createMockMeetingRepository(),
      createVideoRoom: () =>
        createMockVideoRoom({
          setCameraEnabled: async () => {
            cameraCalls += 1;
            if (cameraCalls > 1) throw new Error("Camera permission denied");
          },
        }),
    });

    const roomStore = useMeetingRoomStore();
    await roomStore.joinMeeting("vela-live01");
    expect(roomStore.isSetupComplete).toBe(true);
    expect(roomStore.canEndMeeting).toBe(true);

    await roomStore.toggleCamera();
    expect(roomStore.isCameraEnabled).toBe(true);
    expect(roomStore.errorMessage).toBe("Camera permission denied");

    roomStore.cycleLayoutMode();
    expect(roomStore.layoutMode).toBe("speaker-left");
    await roomStore.leaveMeeting();
    expect(roomStore.isSetupComplete).toBe(false);
  });
});
