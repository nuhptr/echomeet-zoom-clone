import { describe, expect, it } from "bun:test";
import { mapConvexDocumentToMeeting } from "../convex/meetingAuth";
import { buildMeetingPayload, extractRoomName } from "../app/stores/dashboard-modal-helpers";
import { getNextRoomLayout } from "../app/stores/meeting-room-session";
import { extractErrorMessage } from "../app/utils/error-message";

describe("Utilities & Domain Mappers", () => {
  it("extracts sanitized room names from raw IDs and full URLs with query or hash", () => {
    expect(extractRoomName("vela-1234_ab")).toBe("vela-1234_ab");
    expect(extractRoomName("https://velameet.app/meeting/vela-9988")).toBe("vela-9988");
    expect(extractRoomName("https://velameet.app/meeting/vela-9988?utm=1#video")).toBe("vela-9988");
    expect(extractRoomName("  /meeting/vela-77/extra  ")).toBe("vela-77");
    expect(extractRoomName("!!!")).toBe("");
  });

  it("builds normalized instant and scheduled meeting payloads and rejects invalid dates", () => {
    const instantPayload = buildMeetingPayload({
      title: "   ",
      description: "  Quick sync  ",
      scheduledDateTime: "",
      isInstant: true,
    });
    expect(instantPayload.title).toBe("Instant Meeting");
    expect(instantPayload.description).toBe("Quick sync");
    expect(instantPayload.isInstant).toBe(true);
    expect(Number.isNaN(Date.parse(instantPayload.scheduledAt))).toBe(false);

    const scheduledPayload = buildMeetingPayload({
      title: "Quarterly Review",
      description: "Metrics",
      scheduledDateTime: "2026-12-30T15:30:00.000Z",
      isInstant: false,
    });
    expect(scheduledPayload.title).toBe("Quarterly Review");
    expect(scheduledPayload.scheduledAt).toBe("2026-12-30T15:30:00.000Z");

    expect(() =>
      buildMeetingPayload({
        title: "Broken Date",
        description: "",
        scheduledDateTime: "not-a-date",
        isInstant: false,
      }),
    ).toThrow("Please select a valid date and time.");
  });

  it("extracts actionable error messages from fetch payloads and generic errors", () => {
    expect(
      extractErrorMessage(
        { data: { message: "Only the meeting host can end this meeting." } },
        "Fallback",
      ),
    ).toBe("Only the meeting host can end this meeting.");
    expect(extractErrorMessage(new Error("Network offline"), "Fallback")).toBe("Network offline");
    expect(extractErrorMessage({ data: { message: "   " } }, "Fallback")).toBe("Fallback");
    expect(extractErrorMessage(null, "Fallback")).toBe("Fallback");
  });

  it("cycles room gallery layout modes in deterministic order", () => {
    expect(getNextRoomLayout("grid")).toBe("speaker-left");
    expect(getNextRoomLayout("speaker-left")).toBe("speaker-right");
    expect(getNextRoomLayout("speaker-right")).toBe("grid");
  });

  it("maps a Convex meeting document to the pure domain MeetingRecord contract", () => {
    const mappedRecord = mapConvexDocumentToMeeting({
      identifier: "id-42",
      roomName: "vela-42",
      title: "Product Demo",
      description: "Live walkthrough",
      hostUserId: "user_42",
      hostDisplayName: "Grace Hopper",
      scheduledAt: "2026-12-31T12:00:00.000Z",
      status: "live",
      recordingUrl: "https://convex.cloud/demo.webm",
    });

    expect(mappedRecord).toEqual({
      identifier: "id-42",
      roomName: "vela-42",
      title: "Product Demo",
      description: "Live walkthrough",
      hostUserId: "user_42",
      hostDisplayName: "Grace Hopper",
      scheduledAt: "2026-12-31T12:00:00.000Z",
      status: "live",
      recordingUrl: "https://convex.cloud/demo.webm",
    });
  });
});
