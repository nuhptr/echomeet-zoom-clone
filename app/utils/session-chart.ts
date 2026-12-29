import type { MeetingRecord } from "@models/meeting";

/** Represents supported time-range filters for the dashboard activity chart. */
export type ChartRange = "1D" | "1W" | "1M" | "ALL";

/** Represents SVG polyline geometry and endpoint coordinates for the session chart. */
export interface SessionChartGeometry {
  polyline: string;
  endX: number;
  endY: number;
}

/** Resolves the millisecond duration window for a selected dashboard chart range. */
function resolveWindowDurationMs(range: ChartRange): number {
  const dayDurationMs = 86_400_000;
  if (range === "1D") return dayDurationMs;
  if (range === "1W") return 7 * dayDurationMs;
  if (range === "1M") return 30 * dayDurationMs;
  return 90 * dayDurationMs;
}

/** Builds flat or bucketed SVG coordinates from real meeting schedules for the hero chart. */
export function buildSessionChartGeometry(
  meetings: MeetingRecord[],
  range: ChartRange,
): SessionChartGeometry {
  const bucketCount = 12;
  const maxWidth = 572;
  const baselineY = 140;
  const stepX = maxWidth / (bucketCount - 1);

  if (meetings.length === 0) {
    return {
      polyline: `0,${baselineY} ${maxWidth},${baselineY}`,
      endX: maxWidth,
      endY: baselineY,
    };
  }

  const currentTimestampMs = Date.now();
  const windowDurationMs = resolveWindowDurationMs(range);
  const windowStartMs = currentTimestampMs - windowDurationMs;
  const buckets = Array.from({ length: bucketCount }, () => 0);

  for (const meeting of meetings) {
    const scheduledTimestamp = Date.parse(meeting.scheduledAt);
    if (Number.isNaN(scheduledTimestamp)) continue;
    const normalizedRatio = Math.min(
      1,
      Math.max(0, (scheduledTimestamp - windowStartMs) / windowDurationMs),
    );
    const bucketIndex = Math.min(bucketCount - 1, Math.floor(normalizedRatio * bucketCount));
    buckets[bucketIndex] = (buckets[bucketIndex] ?? 0) + 1;
  }

  const peakCount = Math.max(1, ...buckets);
  const coordinates = buckets.map((count, index) => ({
    pointX: Math.round(index * stepX),
    pointY: Math.round(baselineY - (count / peakCount) * 104),
  }));
  const lastCoordinate = coordinates[coordinates.length - 1] ?? {
    pointX: maxWidth,
    pointY: baselineY,
  };

  return {
    polyline: coordinates.map((point) => `${point.pointX},${point.pointY}`).join(" "),
    endX: lastCoordinate.pointX,
    endY: lastCoordinate.pointY,
  };
}
