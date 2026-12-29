import { createError } from "h3";
import { makeFunctionReference } from "convex/server";
import type { MeetingRecord } from "@models/meeting";
import type { EndMeetingResult } from "@server/utils/meeting-repository-port";

/** Typed Convex query reference for listing meetings owned by a host. */
export const listMeetingsQuery = makeFunctionReference<
  "query",
  { serverSecret: string; hostUserId: string },
  MeetingRecord[]
>("meetings:listForUser");

/** Typed Convex query reference for looking up a meeting by ID or room name. */
export const findMeetingByIdQuery = makeFunctionReference<
  "query",
  { serverSecret: string; identifier: string },
  MeetingRecord | null
>("meetings:findById");

/** Typed Convex query reference for looking up a meeting by room name. */
export const findMeetingByRoomNameQuery = makeFunctionReference<
  "query",
  { serverSecret: string; roomName: string },
  MeetingRecord | null
>("meetings:findByRoomName");

/** Typed Convex mutation reference for creating a new host-owned meeting. */
export const createMeetingMutation = makeFunctionReference<
  "mutation",
  {
    serverSecret: string;
    identifier: string;
    roomName: string;
    title: string;
    description: string;
    hostUserId: string;
    hostDisplayName: string;
    scheduledAt: string;
    isInstant: boolean;
  },
  MeetingRecord
>("meetings:create");

/** Typed Convex mutation reference for marking a meeting ended by its host. */
export const markMeetingEndedMutation = makeFunctionReference<
  "mutation",
  { serverSecret: string; identifier: string; actorUserId: string },
  EndMeetingResult
>("meetings:markEnded");

/** Executes a Convex client call and maps upstream failures to safe HTTP errors. */
export async function runConvexCall<TResult>(
  operation: string,
  action: () => Promise<TResult>,
): Promise<TResult> {
  try {
    return await action();
  } catch (caughtError: unknown) {
    const detail = caughtError instanceof Error ? caughtError.message : "Unknown Convex error";
    console.error(`[ConvexMeetingRepository:${operation}]`, detail);
    if (detail.includes("Unauthorized server request")) {
      throw createError({
        statusCode: 503,
        statusMessage: "Service Unavailable",
        message: "Meeting service is temporarily unavailable.",
      });
    }
    throw createError({
      statusCode: 502,
      statusMessage: "Bad Gateway",
      message: "Unable to communicate with the meeting database.",
    });
  }
}
