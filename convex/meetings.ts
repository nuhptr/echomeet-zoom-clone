import { mutationGeneric, queryGeneric } from "convex/server";
import { v as validator } from "convex/values";
import type { MeetingRecord } from "../app/models/meeting";
import {
  assertConvexServerSecret,
  findConvexMeetingDocument,
  mapConvexDocumentToMeeting,
  type ConvexMeetingDocument,
} from "./meetingAuth";

const createMeetingArgs = {
  serverSecret: validator.string(),
  identifier: validator.string(),
  roomName: validator.string(),
  title: validator.string(),
  description: validator.string(),
  hostUserId: validator.string(),
  hostDisplayName: validator.string(),
  scheduledAt: validator.string(),
  isInstant: validator.boolean(),
};

/** Lists up to 200 recent meetings owned by the specified Clerk host sorted newest first. */
export const listForUser = queryGeneric({
  args: { serverSecret: validator.string(), hostUserId: validator.string() },
  handler: async (queryContext, argumentsInput): Promise<MeetingRecord[]> => {
    assertConvexServerSecret(argumentsInput.serverSecret);
    const documents = (await queryContext.db
      .query("meetings")
      .withIndex("by_host_and_scheduled", (query) =>
        query.eq("hostUserId", argumentsInput.hostUserId),
      )
      .order("desc")
      .take(200)) as ConvexMeetingDocument[];
    return documents.map(mapConvexDocumentToMeeting);
  },
});

/** Finds a meeting by its unique identifier or falls back to matching room name. */
export const findById = queryGeneric({
  args: { serverSecret: validator.string(), identifier: validator.string() },
  handler: async (queryContext, argumentsInput): Promise<MeetingRecord | null> => {
    assertConvexServerSecret(argumentsInput.serverSecret);
    const matched = await findConvexMeetingDocument(queryContext.db, argumentsInput.identifier);
    return matched ? mapConvexDocumentToMeeting(matched) : null;
  },
});

/** Finds a meeting by its LiveKit room name. */
export const findByRoomName = queryGeneric({
  args: { serverSecret: validator.string(), roomName: validator.string() },
  handler: async (queryContext, argumentsInput): Promise<MeetingRecord | null> => {
    assertConvexServerSecret(argumentsInput.serverSecret);
    const matched = (await queryContext.db
      .query("meetings")
      .withIndex("by_room_name", (query) => query.eq("roomName", argumentsInput.roomName))
      .unique()) as ConvexMeetingDocument | null;
    return matched ? mapConvexDocumentToMeeting(matched) : null;
  },
});

/** Inserts a new host-owned meeting record into Convex. */
export const create = mutationGeneric({
  args: createMeetingArgs,
  handler: async (mutationContext, argumentsInput): Promise<MeetingRecord> => {
    assertConvexServerSecret(argumentsInput.serverSecret);
    const { serverSecret: _ignoredSecret, isInstant, ...fields } = argumentsInput;
    const newRecord: Omit<ConvexMeetingDocument, "_id"> = {
      ...fields,
      status: isInstant ? "live" : "upcoming",
      recordingUrl: null,
    };
    await mutationContext.db.insert("meetings", newRecord);
    return mapConvexDocumentToMeeting(newRecord);
  },
});

/** Enforces strict host ownership before marking a Convex meeting as `ended`. */
export const markEnded = mutationGeneric({
  args: {
    serverSecret: validator.string(),
    identifier: validator.string(),
    actorUserId: validator.string(),
  },
  handler: async (mutationContext, argumentsInput) => {
    assertConvexServerSecret(argumentsInput.serverSecret);
    const matched = await findConvexMeetingDocument(mutationContext.db, argumentsInput.identifier);
    if (!matched) return { status: "not_found" as const };
    if (matched.hostUserId !== argumentsInput.actorUserId) return { status: "forbidden" as const };
    await mutationContext.db.patch(matched._id as never, { status: "ended" });
    return {
      status: "ended" as const,
      meeting: mapConvexDocumentToMeeting({ ...matched, status: "ended" }),
    };
  },
});
