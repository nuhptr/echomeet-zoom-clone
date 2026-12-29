import { createError, type H3Event } from "h3";
import { useRuntimeConfig } from "#imports";
import { ConvexHttpClient } from "convex/browser";
import { makeFunctionReference } from "convex/server";
import type { MeetingRecord } from "@models/meeting";
import { findMeetingByIdQuery, runConvexCall } from "@server/utils/convex-meeting-refs";

const generateUploadUrlMutation = makeFunctionReference<
  "mutation",
  { serverSecret: string },
  string
>("recordings:generateUploadUrl");

const attachRecordingMutation = makeFunctionReference<
  "mutation",
  { serverSecret: string; identifier: string; actorUserId: string; storageId: string },
  { status: "saved"; meeting: MeetingRecord } | { status: "not_found" } | { status: "forbidden" }
>("recordings:attachRecording");

function resolveConvexCredentials(event: H3Event): { convexUrl: string; convexSecret: string } {
  const runtimeConfig = useRuntimeConfig(event);
  const convexUrl = String(runtimeConfig.convexUrl ?? "").trim();
  const convexSecret = String(runtimeConfig.convexServerSecret ?? "").trim();
  if (convexUrl.length === 0 || convexSecret.length === 0) {
    console.error("[ConvexRecordingStore] Missing Convex URL or server secret.");
    throw createError({
      statusCode: 503,
      statusMessage: "Service Unavailable",
      message: "Recording service is temporarily unavailable.",
    });
  }
  return { convexUrl, convexSecret };
}

/** Verifies meeting existence and host ownership before buffering or uploading bytes. */
export async function verifyRecordingHostOwnership(
  event: H3Event,
  meetingIdentifier: string,
  actorUserId: string,
): Promise<void> {
  const { convexUrl, convexSecret } = resolveConvexCredentials(event);
  const convexClient = new ConvexHttpClient(convexUrl);
  const targetMeeting = await runConvexCall("findById", () =>
    convexClient.query(findMeetingByIdQuery, {
      serverSecret: convexSecret,
      identifier: meetingIdentifier,
    }),
  );
  if (!targetMeeting) {
    throw createError({
      statusCode: 404,
      statusMessage: "Not Found",
      message: "Meeting not found.",
    });
  }
  if (targetMeeting.hostUserId !== actorUserId) {
    throw createError({
      statusCode: 403,
      statusMessage: "Forbidden",
      message: "Only the meeting host can save recordings for this meeting.",
    });
  }
}

/** Uploads a validated recording buffer to Convex Storage and attaches its playback URL. */
export async function saveMeetingRecordingToConvex(
  event: H3Event,
  options: {
    meetingIdentifier: string;
    actorUserId: string;
    recordingBuffer: Uint8Array;
    contentType: string;
  },
): Promise<MeetingRecord> {
  const { convexUrl, convexSecret } = resolveConvexCredentials(event);
  const convexClient = new ConvexHttpClient(convexUrl);
  const uploadUrl = await runConvexCall("generateUploadUrl", () =>
    convexClient.mutation(generateUploadUrlMutation, { serverSecret: convexSecret }),
  );

  const recordingBlob = new Blob([Uint8Array.from(options.recordingBuffer)], {
    type: options.contentType,
  });
  const uploadResponse = await fetch(uploadUrl, {
    method: "POST",
    headers: { "Content-Type": options.contentType },
    body: recordingBlob,
  });
  if (!uploadResponse.ok) {
    const responseBody = await uploadResponse.text().catch(() => "");
    console.error("[ConvexStorageUpload]", uploadResponse.status, responseBody);
    throw createError({
      statusCode: 502,
      statusMessage: "Bad Gateway",
      message: "Unable to save recording. Please try again.",
    });
  }

  const uploadPayload = (await uploadResponse.json()) as { storageId?: string };
  if (!uploadPayload.storageId) {
    throw createError({
      statusCode: 502,
      statusMessage: "Bad Gateway",
      message: "Unable to finalize recording upload.",
    });
  }

  const outcome = await runConvexCall("attachRecording", () =>
    convexClient.mutation(attachRecordingMutation, {
      serverSecret: convexSecret,
      identifier: options.meetingIdentifier,
      actorUserId: options.actorUserId,
      storageId: uploadPayload.storageId as string,
    }),
  );
  if (outcome.status === "not_found") {
    throw createError({
      statusCode: 404,
      statusMessage: "Not Found",
      message: "Meeting not found.",
    });
  }
  if (outcome.status === "forbidden") {
    throw createError({
      statusCode: 403,
      statusMessage: "Forbidden",
      message: "Only the meeting host can save recordings for this meeting.",
    });
  }
  return outcome.meeting;
}
