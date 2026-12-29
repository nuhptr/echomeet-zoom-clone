import { createError, defineEventHandler, getHeader, getRouterParam, readRawBody } from "h3";
import type { MeetingRecord } from "@models/meeting";
import { requireAuthenticatedUser } from "@server/utils/auth-guard";
import {
  saveMeetingRecordingToConvex,
  verifyRecordingHostOwnership,
} from "@server/utils/convex-recording-store";
import { enforceRateLimit } from "@server/utils/rate-limiter";

const MAXIMUM_RECORDING_BYTES = 50 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set(["video/webm", "audio/webm", "video/mp4"]);

function hasValidWebmMagic(buffer: Uint8Array): boolean {
  return (
    buffer.byteLength >= 4 &&
    buffer[0] === 0x1a &&
    buffer[1] === 0x45 &&
    buffer[2] === 0xdf &&
    buffer[3] === 0xa3
  );
}

/**
 * Handles `POST /api/meetings/:id/recording` by enforcing Content-Length,
 * MIME allowlist, and host ownership BEFORE buffering the upload into RAM.
 */
export default defineEventHandler(async (event): Promise<MeetingRecord> => {
  const authenticatedUser = requireAuthenticatedUser(event, "meeting:end");
  enforceRateLimit(event, "meetings:recording", 10, 60_000, authenticatedUser.userId);

  const meetingIdentifier = getRouterParam(event, "id")?.trim() ?? "";
  if (meetingIdentifier.length === 0) {
    throw createError({ statusCode: 400, statusMessage: "Bad Request", message: "Invalid room." });
  }

  const declaredLength = Number(getHeader(event, "content-length") ?? 0);
  if (Number.isFinite(declaredLength) && declaredLength > MAXIMUM_RECORDING_BYTES) {
    throw createError({
      statusCode: 413,
      statusMessage: "Payload Too Large",
      message: "Recording exceeds the 50 MB upload limit.",
    });
  }

  const rawContentType = getHeader(event, "content-type") ?? "";
  const contentType = rawContentType.split(";")[0]?.trim().toLowerCase() ?? "";
  if (!ALLOWED_MIME_TYPES.has(contentType)) {
    throw createError({
      statusCode: 415,
      statusMessage: "Unsupported Media Type",
      message: "Only WebM or MP4 recordings are supported.",
    });
  }

  await verifyRecordingHostOwnership(event, meetingIdentifier, authenticatedUser.userId);

  const rawBuffer = await readRawBody(event, false);
  if (!rawBuffer || rawBuffer.byteLength === 0) {
    throw createError({ statusCode: 400, statusMessage: "Bad Request", message: "Empty payload." });
  }
  if (rawBuffer.byteLength > MAXIMUM_RECORDING_BYTES) {
    throw createError({
      statusCode: 413,
      statusMessage: "Payload Too Large",
      message: "Recording exceeds the 50 MB upload limit.",
    });
  }
  if (contentType.endsWith("/webm") && !hasValidWebmMagic(rawBuffer)) {
    throw createError({
      statusCode: 415,
      statusMessage: "Unsupported Media Type",
      message: "Invalid WebM recording file.",
    });
  }

  return saveMeetingRecordingToConvex(event, {
    meetingIdentifier,
    actorUserId: authenticatedUser.userId,
    recordingBuffer: rawBuffer,
    contentType,
  });
});
