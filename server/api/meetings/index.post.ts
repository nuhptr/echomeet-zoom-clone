import { createError, defineEventHandler, readBody, setResponseStatus } from "h3";
import type { CreateMeetingInput, MeetingRecord } from "@models/meeting";
import { requireAuthenticatedUser } from "@server/utils/auth-guard";
import { resolveClerkDisplayName } from "@server/utils/clerk-profile";
import { getMeetingRepository } from "@server/utils/meeting-store";
import { enforceRateLimit } from "@server/utils/rate-limiter";

const MAXIMUM_TITLE_LENGTH = 120;
const MAXIMUM_DESCRIPTION_LENGTH = 500;

function parseCreateMeetingInput(rawBody: unknown): CreateMeetingInput {
  if (!rawBody || typeof rawBody !== "object") {
    throw createError({
      statusCode: 400,
      statusMessage: "Bad Request",
      message: "Request body must be a JSON object.",
    });
  }

  const candidate = rawBody as Record<string, unknown>;
  const title = typeof candidate.title === "string" ? candidate.title.trim() : "";
  const description = typeof candidate.description === "string" ? candidate.description.trim() : "";
  const isInstant = Boolean(candidate.isInstant);
  const rawScheduledAt =
    typeof candidate.scheduledAt === "string" ? candidate.scheduledAt.trim() : "";

  if (title.length === 0 || title.length > MAXIMUM_TITLE_LENGTH) {
    throw createError({
      statusCode: 400,
      statusMessage: "Bad Request",
      message: "Meeting title must be between 1 and 120 characters.",
    });
  }

  if (description.length > MAXIMUM_DESCRIPTION_LENGTH) {
    throw createError({
      statusCode: 400,
      statusMessage: "Bad Request",
      message: "Meeting description must not exceed 500 characters.",
    });
  }

  const resolvedScheduledAt =
    isInstant && rawScheduledAt.length === 0 ? new Date().toISOString() : rawScheduledAt;

  if (resolvedScheduledAt.length === 0 || Number.isNaN(Date.parse(resolvedScheduledAt))) {
    throw createError({
      statusCode: 400,
      statusMessage: "Bad Request",
      message: "A valid ISO-8601 scheduledAt timestamp is required.",
    });
  }

  return {
    title,
    description,
    scheduledAt: new Date(resolvedScheduledAt).toISOString(),
    isInstant,
  };
}

/**
 * Handles `POST /api/meetings` by validating the payload, creating a new
 * host-owned meeting record, and returning HTTP `201 Created`.
 */
export default defineEventHandler(async (event): Promise<MeetingRecord> => {
  const authenticatedUser = requireAuthenticatedUser(event, "meeting:create");

  enforceRateLimit(event, "meetings:create", 20, 60_000, authenticatedUser.userId);

  const rawBody = await readBody<unknown>(event);
  const validatedInput = parseCreateMeetingInput(rawBody);
  const hostDisplayName = await resolveClerkDisplayName(event, authenticatedUser);
  const createdMeeting = await getMeetingRepository(event).create(
    authenticatedUser.userId,
    hostDisplayName,
    validatedInput,
  );

  setResponseStatus(event, 201);
  return createdMeeting;
});
