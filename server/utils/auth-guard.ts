import type { H3Event } from "h3";
import { createError } from "h3";

/** Granular PBAC permissions enforced across VelaMeet Nitro API routes. */
export type MeetingPermission = "meeting:read" | "meeting:create" | "meeting:join" | "meeting:end";

/** Default PBAC permission set granted to authenticated VelaMeet workspace users. */
export const DEFAULT_MEMBER_PERMISSIONS: readonly MeetingPermission[] = [
  "meeting:read",
  "meeting:create",
  "meeting:join",
  "meeting:end",
];

/** Verified server-side user identity and PBAC permissions extracted from Clerk. */
export interface AuthenticatedUser {
  userId: string;
  displayName: string;
  permissions: readonly MeetingPermission[];
}

interface ClerkSessionClaims {
  fullName?: unknown;
  name?: unknown;
  firstName?: unknown;
  email?: unknown;
  permissions?: unknown;
}

interface ClerkAuthState {
  userId?: string | null;
  sessionClaims?: ClerkSessionClaims | null;
}

function resolveDisplayName(claims: ClerkSessionClaims | null | undefined): string {
  const candidates = [claims?.fullName, claims?.name, claims?.firstName, claims?.email];

  for (const candidate of candidates) {
    if (typeof candidate === "string" && candidate.trim().length > 0) {
      return candidate.trim();
    }
  }

  return "VelaMeet Member";
}

function resolvePermissions(
  claims: ClerkSessionClaims | null | undefined,
): readonly MeetingPermission[] {
  if (!Array.isArray(claims?.permissions)) {
    return DEFAULT_MEMBER_PERMISSIONS;
  }

  return claims.permissions.filter((entry): entry is MeetingPermission =>
    DEFAULT_MEMBER_PERMISSIONS.includes(entry as MeetingPermission),
  );
}

/**
 * Verifies the Clerk session on the Nitro server event and enforces that the
 * authenticated user holds the required PBAC permission.
 */
export function requireAuthenticatedUser(
  event: H3Event,
  requiredPermission: MeetingPermission,
): AuthenticatedUser {
  const authResolver = event.context.auth as (() => ClerkAuthState) | undefined;
  const authState = typeof authResolver === "function" ? authResolver() : undefined;
  const userId = authState?.userId?.trim() ?? "";

  if (userId.length === 0) {
    throw createError({
      statusCode: 401,
      statusMessage: "Unauthorized",
      message: "A valid authenticated session is required.",
    });
  }

  const permissions = resolvePermissions(authState?.sessionClaims);

  if (!permissions.includes(requiredPermission)) {
    throw createError({
      statusCode: 403,
      statusMessage: "Forbidden",
      message: "You do not have permission to perform this action.",
    });
  }

  return { userId, displayName: resolveDisplayName(authState?.sessionClaims), permissions };
}
