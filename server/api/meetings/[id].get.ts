import { createError, defineEventHandler, getRouterParam } from "h3";
import type { MeetingRecord } from "@models/meeting";
import { requireAuthenticatedUser } from "@server/utils/auth-guard";
import { getMeetingRepository } from "@server/utils/meeting-store";
import { enforceRateLimit } from "@server/utils/rate-limiter";

/**
 * Handles `GET /api/meetings/:id` by resolving a host-owned meeting record
 * and returning `404` when absent or owned by another user (IDOR prevention).
 */
export default defineEventHandler(async (event): Promise<MeetingRecord> => {
  const authenticatedUser = requireAuthenticatedUser(event, "meeting:read");
  enforceRateLimit(event, "meetings:detail", 60, 60_000, authenticatedUser.userId);

  const meetingIdentifier = getRouterParam(event, "id")?.trim() ?? "";

  if (meetingIdentifier.length === 0) {
    throw createError({
      statusCode: 400,
      statusMessage: "Bad Request",
      message: "A valid meeting identifier is required.",
    });
  }

  const meeting = await getMeetingRepository(event).findById(meetingIdentifier);

  if (!meeting || meeting.hostUserId !== authenticatedUser.userId) {
    throw createError({
      statusCode: 404,
      statusMessage: "Not Found",
      message: "Meeting not found.",
    });
  }

  return meeting;
});
