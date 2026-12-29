import { createError, defineEventHandler, getRouterParam } from "h3";
import type { MeetingRecord } from "@models/meeting";
import { requireAuthenticatedUser } from "@server/utils/auth-guard";
import { getMeetingRepository } from "@server/utils/meeting-store";
import { enforceRateLimit } from "@server/utils/rate-limiter";

/**
 * Handles `POST /api/meetings/:id/end` by verifying PBAC permission and strict
 * host ownership before transitioning the target meeting to `ended`.
 */
export default defineEventHandler(async (event): Promise<MeetingRecord> => {
  const authenticatedUser = requireAuthenticatedUser(event, "meeting:end");

  enforceRateLimit(event, "meetings:end", 20, 60_000, authenticatedUser.userId);

  const meetingIdentifier = getRouterParam(event, "id")?.trim() ?? "";

  if (meetingIdentifier.length === 0) {
    throw createError({
      statusCode: 400,
      statusMessage: "Bad Request",
      message: "A valid meeting identifier is required.",
    });
  }

  const endOutcome = await getMeetingRepository(event).markEnded(
    meetingIdentifier,
    authenticatedUser.userId,
  );

  if (endOutcome.status === "not_found") {
    throw createError({
      statusCode: 404,
      statusMessage: "Not Found",
      message: "Meeting not found.",
    });
  }

  if (endOutcome.status === "forbidden") {
    throw createError({
      statusCode: 403,
      statusMessage: "Forbidden",
      message: "Only the meeting host can end this meeting.",
    });
  }

  return endOutcome.meeting;
});
