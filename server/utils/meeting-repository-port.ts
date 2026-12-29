import type { CreateMeetingInput, MeetingRecord } from "@models/meeting";

/** Outcome returned when attempting to end a meeting with ownership verification. */
export type EndMeetingResult =
  { status: "ended"; meeting: MeetingRecord } | { status: "not_found" } | { status: "forbidden" };

/** Async repository port contract for server-side VelaMeet meeting persistence (DIP). */
export interface ServerMeetingRepositoryPort {
  /** Lists all meetings accessible to the authenticated user. */
  listForUser(userId: string): Promise<MeetingRecord[]>;
  /** Finds a meeting by its unique identifier or room name. */
  findById(identifier: string): Promise<MeetingRecord | null>;
  /** Finds a meeting by its LiveKit room name. */
  findByRoomName(roomName: string): Promise<MeetingRecord | null>;
  /** Creates and stores a new meeting owned by the specified host. */
  create(
    hostUserId: string,
    hostDisplayName: string,
    input: CreateMeetingInput,
  ): Promise<MeetingRecord>;
  /** Marks a meeting as ended only when the caller matches the meeting host. */
  markEnded(identifier: string, actorUserId: string): Promise<EndMeetingResult>;
}
