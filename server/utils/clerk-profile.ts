import type { H3Event } from "h3";
import { clerkClient } from "@clerk/nuxt/server";
import type { AuthenticatedUser } from "@server/utils/auth-guard";

const FALLBACK_DISPLAY_NAME = "VelaMeet Member";

/**
 * Resolves the authenticated Clerk user's real display name by querying Clerk's
 * backend API whenever session JWT claims omit profile name fields.
 */
export async function resolveClerkDisplayName(
  event: H3Event,
  authenticatedUser: AuthenticatedUser,
): Promise<string> {
  if (authenticatedUser.displayName !== FALLBACK_DISPLAY_NAME) {
    return authenticatedUser.displayName;
  }

  try {
    const clerkUser = await clerkClient(event).users.getUser(authenticatedUser.userId);
    const fullName = [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ").trim();
    const primaryEmail =
      clerkUser.emailAddresses.find((address) => address.id === clerkUser.primaryEmailAddressId)
        ?.emailAddress ?? clerkUser.emailAddresses[0]?.emailAddress;
    const candidates = [clerkUser.fullName, fullName, clerkUser.username, primaryEmail];

    for (const candidate of candidates) {
      if (typeof candidate === "string" && candidate.trim().length > 0) {
        return candidate.trim();
      }
    }
  } catch (caughtError: unknown) {
    const detail = caughtError instanceof Error ? caughtError.message : "Unknown Clerk error";
    console.error("[resolveClerkDisplayName]", detail);
  }

  return authenticatedUser.displayName;
}
