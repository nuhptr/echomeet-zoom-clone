import type {
  CreateMeetingInput,
  LiveKitTokenGrant,
  MeetingRecord,
} from "../../app/models/meeting";
import type { MeetingRepositoryPort } from "../../app/models/meeting-repository";
import type { RoomParticipantState, VideoRoomPort } from "../../app/models/video-client";

/** Creates a fixture meeting record with optional field overrides for store tests. */
export function createMeetingFixture(overrides: Partial<MeetingRecord> = {}): MeetingRecord {
  return {
    identifier: "meeting-001",
    roomName: "vela-1234abcd",
    title: "Architecture Sync",
    description: "Weekly system review",
    hostUserId: "user_host_01",
    hostDisplayName: "Ada Lovelace",
    scheduledAt: "2026-12-30T10:00:00.000Z",
    status: "upcoming",
    recordingUrl: null,
    ...overrides,
  };
}

/** Creates a configurable mock MeetingRepositoryPort for Pinia store tests. */
export function createMockMeetingRepository(
  overrides: Partial<MeetingRepositoryPort> = {},
): MeetingRepositoryPort {
  return {
    listMeetings: async () => [],
    getMeetingById: async () => null,
    createMeeting: async (payload: CreateMeetingInput) =>
      createMeetingFixture({ roomName: "vela-created1", title: payload.title }),
    endMeeting: async () => {},
    requestRoomToken: async (roomName: string): Promise<LiveKitTokenGrant> => ({
      token: "signed-jwt",
      serverUrl: "wss://livekit.example.com",
      roomName,
      participantIdentity: "user_host_01",
      canEndMeeting: true,
    }),
    ...overrides,
  };
}

/** Creates an in-memory mock VideoRoomPort for deterministic meeting room tests. */
export function createMockVideoRoom(overrides: Partial<VideoRoomPort> = {}): VideoRoomPort {
  let participantListener: ((participants: RoomParticipantState[]) => void) | null = null;
  return {
    connect: async () => {
      participantListener?.([]);
    },
    disconnect: async () => {},
    setMicrophoneEnabled: async () => {},
    setCameraEnabled: async () => {},
    setScreenShareEnabled: async () => {},
    subscribeParticipants: (listener) => {
      participantListener = listener;
      return () => {
        participantListener = null;
      };
    },
    subscribeDisconnected: () => () => {},
    ...overrides,
  };
}
