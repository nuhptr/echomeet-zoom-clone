import type { CreateMeetingInput, LiveKitTokenGrant, MeetingRecord } from "@models/meeting";
import type { MeetingRepositoryPort } from "@models/meeting-repository";

/**
 * Implements MeetingRepositoryPort over Nuxt Nitro HTTP endpoints using $fetch.
 */
export class HttpMeetingRepository implements MeetingRepositoryPort {
  /**
   * Retrieves all meetings visible to the authenticated user.
   */
  public async listMeetings(): Promise<MeetingRecord[]> {
    return await $fetch<MeetingRecord[]>("/api/meetings");
  }

  /**
   * Retrieves a single meeting record by its unique identifier, returning null if not found.
   */
  public async getMeetingById(meetingId: string): Promise<MeetingRecord | null> {
    try {
      return await $fetch<MeetingRecord>(`/api/meetings/${encodeURIComponent(meetingId)}`);
    } catch {
      return null;
    }
  }

  /**
   * Creates an instant or scheduled meeting via the Nitro meetings endpoint.
   */
  public async createMeeting(payload: CreateMeetingInput): Promise<MeetingRecord> {
    return await $fetch<MeetingRecord>("/api/meetings", {
      method: "POST",
      body: payload,
    });
  }

  /**
   * Marks an active meeting as ended for all connected participants.
   */
  public async endMeeting(meetingId: string): Promise<void> {
    await $fetch<{ ok: boolean }>(`/api/meetings/${encodeURIComponent(meetingId)}/end`, {
      method: "POST",
    });
  }

  /**
   * Requests a signed LiveKit access token grant for joining the specified room.
   */
  public async requestRoomToken(roomName: string): Promise<LiveKitTokenGrant> {
    return await $fetch<LiveKitTokenGrant>("/api/livekit/token", {
      method: "POST",
      body: { roomName },
    });
  }
}
