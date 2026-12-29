/**
 * Represents the lifecycle status of a scheduled or active VelaMeet session.
 */
export type MeetingStatus = "upcoming" | "live" | "ended";

/**
 * Defines supported video gallery arrangements inside an active meeting room.
 */
export type RoomLayoutMode = "grid" | "speaker-left" | "speaker-right";

/**
 * Represents a persisted or scheduled video meeting record owned by a host.
 */
export interface MeetingRecord {
  identifier: string;
  roomName: string;
  title: string;
  description: string;
  hostUserId: string;
  hostDisplayName: string;
  scheduledAt: string;
  status: MeetingStatus;
  recordingUrl: string | null;
}

/**
 * Input payload required to schedule or start a new VelaMeet session.
 */
export interface CreateMeetingInput {
  title: string;
  description: string;
  scheduledAt: string;
  isInstant: boolean;
}

/**
 * Represents a signed LiveKit room access credential issued by Nitro.
 */
export interface LiveKitTokenGrant {
  token: string;
  serverUrl: string;
  roomName: string;
  participantIdentity: string;
  canEndMeeting: boolean;
}
