import { defineEventHandler } from "h3";
import type { MeetingRecord } from "@models/meeting";
import { requireAuthenticatedUser } from "@server/utils/auth-guard";
import { getMeetingRepository } from "@server/utils/meeting-store";
import { enforceRateLimit } from "@server/utils/rate-limiter";

/**
 * Handles `GET /api/meetings` by returning all scheduled, live, ended, and
 * recorded meetings accessible to the authenticated Clerk user.
 */
export default defineEventHandler(async (event): Promise<MeetingRecord[]> => {
  const authenticatedUser = requireAuthenticatedUser(event, "meeting:read");

  enforceRateLimit(event, "meetings:list", 60, 60_000, authenticatedUser.userId);

  return getMeetingRepository(event).listForUser(authenticatedUser.userId);
});
