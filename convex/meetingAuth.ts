import type { GenericDatabaseReader, GenericDataModel } from "convex/server";
import type { MeetingRecord, MeetingStatus } from "../app/models/meeting";

/** Represents a stored meeting document shape inside Convex. */
export interface ConvexMeetingDocument {
  _id: string;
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
 * Verifies the shared server-to-server secret sent by the Nitro gateway
 * before allowing access to Convex meeting queries or mutations.
 */
export function assertConvexServerSecret(providedSecret: string): void {
  const expectedSecret = process.env.CONVEX_SERVER_SECRET?.trim() ?? "";
  if (expectedSecret.length === 0 || providedSecret.length !== expectedSecret.length) {
    throw new Error("Unauthorized server request.");
  }
  let mismatchMask = 0;
  for (let index = 0; index < expectedSecret.length; index += 1) {
    mismatchMask |= expectedSecret.charCodeAt(index) ^ providedSecret.charCodeAt(index);
  }
  if (mismatchMask !== 0) {
    throw new Error("Unauthorized server request.");
  }
}

/** Maps a Convex meeting document to the pure domain `MeetingRecord` contract. */
export function mapConvexDocumentToMeeting(
  document: Omit<ConvexMeetingDocument, "_id">,
): MeetingRecord {
  return {
    identifier: document.identifier,
    roomName: document.roomName,
    title: document.title,
    description: document.description,
    hostUserId: document.hostUserId,
    hostDisplayName: document.hostDisplayName,
    scheduledAt: document.scheduledAt,
    status: document.status,
    recordingUrl: document.recordingUrl,
  };
}

/** Looks up a meeting document by unique identifier or falls back to room name. */
export async function findConvexMeetingDocument(
  database: GenericDatabaseReader<GenericDataModel>,
  identifier: string,
): Promise<ConvexMeetingDocument | null> {
  const byIdentifier = (await database
    .query("meetings")
    .withIndex("by_identifier", (indexQuery) => indexQuery.eq("identifier", identifier))
    .unique()) as ConvexMeetingDocument | null;
  if (byIdentifier) return byIdentifier;

  return (await database
    .query("meetings")
    .withIndex("by_room_name", (indexQuery) => indexQuery.eq("roomName", identifier))
    .unique()) as ConvexMeetingDocument | null;
}
