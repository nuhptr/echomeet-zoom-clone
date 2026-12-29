import { createError, type H3Event } from "h3";
import { useRuntimeConfig } from "#imports";
import { ConvexMeetingRepository } from "@server/utils/convex-meeting-store";
import type { ServerMeetingRepositoryPort } from "@server/utils/meeting-repository-port";

let cachedConvex: { url: string; secret: string; repository: ConvexMeetingRepository } | null =
  null;

/**
 * Resolves the Convex-backed meeting repository for Nitro API handlers,
 * failing closed with HTTP 503 when Convex credentials are not configured.
 */
export function getMeetingRepository(event?: H3Event): ServerMeetingRepositoryPort {
  const runtimeConfig = useRuntimeConfig(event);
  const convexUrl = String(runtimeConfig.convexUrl ?? "").trim();
  const convexSecret = String(runtimeConfig.convexServerSecret ?? "").trim();

  if (convexUrl.length === 0 || convexSecret.length === 0) {
    console.error("[getMeetingRepository] Missing NUXT_CONVEX_URL or NUXT_CONVEX_SERVER_SECRET.");
    throw createError({
      statusCode: 503,
      statusMessage: "Service Unavailable",
      message: "Meeting service is temporarily unavailable.",
    });
  }

  if (cachedConvex?.url !== convexUrl || cachedConvex?.secret !== convexSecret) {
    cachedConvex = {
      url: convexUrl,
      secret: convexSecret,
      repository: new ConvexMeetingRepository(convexUrl, convexSecret),
    };
  }

  return cachedConvex.repository;
}
