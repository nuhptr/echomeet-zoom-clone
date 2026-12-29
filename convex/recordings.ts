import { mutationGeneric } from "convex/server";
import { v as validator } from "convex/values";
import type { MeetingRecord } from "../app/models/meeting";
import {
  assertConvexServerSecret,
  findConvexMeetingDocument,
  mapConvexDocumentToMeeting,
} from "./meetingAuth";

/** Generates a signed one-time Convex File Storage upload URL for Nitro. */
export const generateUploadUrl = mutationGeneric({
  args: { serverSecret: validator.string() },
  handler: async (mutationContext, argumentsInput): Promise<string> => {
    assertConvexServerSecret(argumentsInput.serverSecret);
    return mutationContext.storage.generateUploadUrl();
  },
});

/**
 * Verifies host ownership, resolves the public Convex storage URL, and attaches
 * it as `recordingUrl` on the target meeting document.
 */
export const attachRecording = mutationGeneric({
  args: {
    serverSecret: validator.string(),
    identifier: validator.string(),
    actorUserId: validator.string(),
    storageId: validator.id("_storage"),
  },
  handler: async (
    mutationContext,
    argumentsInput,
  ): Promise<
    { status: "saved"; meeting: MeetingRecord } | { status: "not_found" } | { status: "forbidden" }
  > => {
    assertConvexServerSecret(argumentsInput.serverSecret);
    const matched = await findConvexMeetingDocument(mutationContext.db, argumentsInput.identifier);
    if (!matched) {
      await mutationContext.storage.delete(argumentsInput.storageId);
      return { status: "not_found" };
    }
    if (matched.hostUserId !== argumentsInput.actorUserId) {
      await mutationContext.storage.delete(argumentsInput.storageId);
      return { status: "forbidden" };
    }

    const recordingUrl = await mutationContext.storage.getUrl(argumentsInput.storageId);
    if (!recordingUrl) {
      throw new Error("Unable to resolve uploaded recording URL.");
    }

    await mutationContext.db.patch(matched._id as never, { recordingUrl });
    return {
      status: "saved",
      meeting: mapConvexDocumentToMeeting({ ...matched, recordingUrl }),
    };
  },
});
