import type { CreateMeetingInput } from "@models/meeting";

/** Extracts a sanitized room identifier from a pasted meeting URL or room ID. */
export function extractRoomName(rawInput: string): string {
  const afterPrefix = rawInput.trim().split("/meeting/").pop() ?? rawInput.trim();
  const baseSegment = afterPrefix.split(/[?#/]/)[0] ?? "";
  return baseSegment.replace(/[^a-zA-Z0-9_-]/g, "");
}

/** Returns a default datetime-local string set one hour ahead of now. */
export function createDefaultScheduleInput(): string {
  return new Date(Date.now() + 3_600_000).toISOString().slice(0, 16);
}

/** Copies the absolute invite URL for a room to the browser clipboard when available. */
export async function copyRoomInviteUrl(roomName: string): Promise<void> {
  if (typeof navigator === "undefined" || !navigator.clipboard) return;
  await navigator.clipboard.writeText(`${window.location.origin}/meeting/${roomName}`);
}

/** Builds a normalized meeting creation payload from dashboard form inputs. */
export function buildMeetingPayload(fields: {
  title: string;
  description: string;
  scheduledDateTime: string;
  isInstant: boolean;
}): CreateMeetingInput {
  let scheduledAt: string;
  if (fields.isInstant) {
    scheduledAt = new Date().toISOString();
  } else {
    const parsedDate = new Date(fields.scheduledDateTime);
    if (Number.isNaN(parsedDate.getTime())) {
      throw new Error("Please select a valid date and time.");
    }
    scheduledAt = parsedDate.toISOString();
  }

  return {
    title: fields.title.trim() || (fields.isInstant ? "Instant Meeting" : "Scheduled Meeting"),
    description: fields.description.trim(),
    scheduledAt,
    isInstant: fields.isInstant,
  };
}
