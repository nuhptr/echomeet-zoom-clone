import type { CreateMeetingInput, LiveKitTokenGrant, MeetingRecord } from "@models/meeting";

/**
 * Abstracts meeting catalog and token retrieval so ViewModels remain decoupled
 * from Nitro HTTP endpoints or future database-backed transports (DIP).
 */
export interface MeetingRepositoryPort {
  listMeetings(): Promise<MeetingRecord[]>;
  getMeetingById(meetingId: string): Promise<MeetingRecord | null>;
  createMeeting(payload: CreateMeetingInput): Promise<MeetingRecord>;
  endMeeting(meetingId: string): Promise<void>;
  requestRoomToken(roomName: string): Promise<LiveKitTokenGrant>;
}
