import { createError, defineEventHandler, readBody } from "h3";
import { useRuntimeConfig } from "#imports";
import { AccessToken } from "livekit-server-sdk";
import type { LiveKitTokenGrant } from "@models/meeting";
import { requireAuthenticatedUser } from "@server/utils/auth-guard";
import { resolveClerkDisplayName } from "@server/utils/clerk-profile";
import { getMeetingRepository } from "@server/utils/meeting-store";
import { enforceRateLimit } from "@server/utils/rate-limiter";

const ROOM_NAME_PATTERN = /^[a-zA-Z0-9_-]{3,120}$/;

function parseRoomName(rawBody: unknown): string {
  if (!rawBody || typeof rawBody !== "object") {
    throw createError({
      statusCode: 400,
      statusMessage: "Bad Request",
      message: "Request body must include a roomName.",
    });
  }

  const candidate = rawBody as Record<string, unknown>;
  const roomName = typeof candidate.roomName === "string" ? candidate.roomName.trim() : "";

  if (!ROOM_NAME_PATTERN.test(roomName)) {
    throw createError({
      statusCode: 400,
      statusMessage: "Bad Request",
      message: "roomName must be 3-120 alphanumeric, hyphen, or underscore characters.",
    });
  }

  return roomName;
}

/**
 * Handles `POST /api/livekit/token` by issuing a signed LiveKit room access
 * token for an authenticated user without exposing credentials or raw errors.
 */
export default defineEventHandler(async (event): Promise<LiveKitTokenGrant> => {
  const authenticatedUser = requireAuthenticatedUser(event, "meeting:join");

  enforceRateLimit(event, "livekit:token", 30, 60_000, authenticatedUser.userId);

  const rawBody = await readBody<unknown>(event);
  const roomName = parseRoomName(rawBody);
  const runtimeConfig = useRuntimeConfig(event);
  const livekitApiKey = String(runtimeConfig.livekitApiKey ?? "").trim();
  const livekitApiSecret = String(runtimeConfig.livekitApiSecret ?? "").trim();
  const livekitServerUrl = String(runtimeConfig.public?.livekitUrl ?? "").trim();

  if (
    livekitApiKey.length === 0 ||
    livekitApiSecret.length === 0 ||
    livekitServerUrl.length === 0
  ) {
    throw createError({
      statusCode: 503,
      statusMessage: "Service Unavailable",
      message: "Live video service is not configured.",
    });
  }

  const meetingRecord = await getMeetingRepository(event).findById(roomName);
  if (meetingRecord?.status === "ended") {
    throw createError({
      statusCode: 410,
      statusMessage: "Gone",
      message: "This meeting has already ended.",
    });
  }
  const canEndMeeting = Boolean(
    meetingRecord && meetingRecord.hostUserId === authenticatedUser.userId,
  );
  const participantDisplayName = await resolveClerkDisplayName(event, authenticatedUser);

  try {
    const accessToken = new AccessToken(livekitApiKey, livekitApiSecret, {
      identity: authenticatedUser.userId,
      name: participantDisplayName,
      ttl: "2h",
    });

    accessToken.addGrant({
      room: roomName,
      roomJoin: true,
      canPublish: true,
      canSubscribe: true,
      canPublishData: true,
    });

    const signedToken = await accessToken.toJwt();

    return {
      token: signedToken,
      serverUrl: livekitServerUrl,
      roomName,
      participantIdentity: authenticatedUser.userId,
      canEndMeeting,
    };
  } catch {
    throw createError({
      statusCode: 500,
      statusMessage: "Internal Server Error",
      message: "Unable to issue live room access token.",
    });
  }
});
