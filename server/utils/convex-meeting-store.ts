import { randomUUID } from "node:crypto";
import { ConvexHttpClient } from "convex/browser";
import type { CreateMeetingInput, MeetingRecord } from "@models/meeting";
import type {
  EndMeetingResult,
  ServerMeetingRepositoryPort,
} from "@server/utils/meeting-repository-port";
import {
  createMeetingMutation,
  findMeetingByIdQuery,
  findMeetingByRoomNameQuery,
  listMeetingsQuery,
  markMeetingEndedMutation,
  runConvexCall,
} from "@server/utils/convex-meeting-refs";

/**
 * Convex-backed server repository implementing `ServerMeetingRepositoryPort`
 * over `ConvexHttpClient` with shared server-to-server secret authentication.
 */
export class ConvexMeetingRepository implements ServerMeetingRepositoryPort {
  private readonly convexClient: ConvexHttpClient;
  private readonly serverSecret: string;

  constructor(convexUrl: string, serverSecret: string) {
    this.convexClient = new ConvexHttpClient(convexUrl);
    this.serverSecret = serverSecret;
  }

  /** Lists all meetings owned by the given host from Convex. */
  async listForUser(userId: string): Promise<MeetingRecord[]> {
    return runConvexCall("listForUser", () =>
      this.convexClient.query(listMeetingsQuery, {
        serverSecret: this.serverSecret,
        hostUserId: userId,
      }),
    );
  }

  /** Looks up a meeting by identifier or room name in Convex. */
  async findById(identifier: string): Promise<MeetingRecord | null> {
    return runConvexCall("findById", () =>
      this.convexClient.query(findMeetingByIdQuery, {
        serverSecret: this.serverSecret,
        identifier,
      }),
    );
  }

  /** Looks up a meeting by LiveKit room name in Convex. */
  async findByRoomName(roomName: string): Promise<MeetingRecord | null> {
    return runConvexCall("findByRoomName", () =>
      this.convexClient.query(findMeetingByRoomNameQuery, {
        serverSecret: this.serverSecret,
        roomName,
      }),
    );
  }

  /** Persists a newly created meeting owned by the authenticated host in Convex. */
  async create(
    hostUserId: string,
    hostDisplayName: string,
    input: CreateMeetingInput,
  ): Promise<MeetingRecord> {
    const meetingIdentifier = randomUUID();
    return runConvexCall("create", () =>
      this.convexClient.mutation(createMeetingMutation, {
        serverSecret: this.serverSecret,
        identifier: meetingIdentifier,
        roomName: `vela-${meetingIdentifier.slice(0, 8)}`,
        title: input.title,
        description: input.description,
        hostUserId,
        hostDisplayName,
        scheduledAt: input.scheduledAt,
        isInstant: input.isInstant,
      }),
    );
  }

  /** Transitions a meeting to `ended` in Convex after verifying host ownership. */
  async markEnded(identifier: string, actorUserId: string): Promise<EndMeetingResult> {
    return runConvexCall("markEnded", () =>
      this.convexClient.mutation(markMeetingEndedMutation, {
        serverSecret: this.serverSecret,
        identifier,
        actorUserId,
      }),
    );
  }
}
