import { afterEach, describe, expect, it } from "bun:test";
import type { H3Event } from "h3";
import { assertConvexServerSecret } from "../convex/meetingAuth";
import { isBlockedAiCrawler } from "../server/middleware/ai-bot-guard";
import { requireAuthenticatedUser } from "../server/utils/auth-guard";
import { InMemorySlidingWindowRateLimiter } from "../server/utils/rate-limiter";

/** Creates a minimal mock H3Event with a custom Clerk auth resolver for PBAC tests. */
function createMockAuthEvent(authState: {
  userId?: string | null;
  sessionClaims?: Record<string, unknown> | null;
}): H3Event {
  return { context: { auth: () => authState } } as unknown as H3Event;
}

describe("Server Security & PBAC Guards", () => {
  const originalConvexSecret = process.env.CONVEX_SERVER_SECRET;

  afterEach(() => {
    process.env.CONVEX_SERVER_SECRET = originalConvexSecret;
  });

  it("enforces sliding-window quotas and evicts oldest keys in rate limiter", () => {
    const rateLimiter = new InMemorySlidingWindowRateLimiter(2);
    expect(rateLimiter.consume("scope:client-one", 2, 60_000).allowed).toBe(true);
    expect(rateLimiter.consume("scope:client-one", 2, 60_000).allowed).toBe(true);

    const blockedDecision = rateLimiter.consume("scope:client-one", 2, 60_000);
    expect(blockedDecision.allowed).toBe(false);
    expect(blockedDecision.retryAfterSeconds).toBeGreaterThanOrEqual(1);

    expect(rateLimiter.consume("scope:client-two", 1, 60_000).allowed).toBe(true);
    expect(rateLimiter.consume("scope:client-three", 1, 60_000).allowed).toBe(true);
    expect(rateLimiter.consume("scope:client-one", 2, 60_000).allowed).toBe(true);
  });

  it("identifies blocked AI crawler user agents while permitting standard browsers", () => {
    expect(isBlockedAiCrawler("Mozilla/5.0 (compatible; GPTBot/1.0)")).toBe(true);
    expect(isBlockedAiCrawler("ClaudeBot/1.0")).toBe(true);
    expect(isBlockedAiCrawler("Bytespider")).toBe(true);
    expect(isBlockedAiCrawler("Mozilla/5.0 Chrome/135.0 Safari/537.36")).toBe(false);
  });

  it("throws 401 Unauthorized when no Clerk user session is present", () => {
    const unauthenticatedEvent = createMockAuthEvent({ userId: null });
    expect(() => requireAuthenticatedUser(unauthenticatedEvent, "meeting:read")).toThrow(
      "A valid authenticated session is required.",
    );
  });

  it("throws 403 Forbidden when session claims omit the required PBAC permission", () => {
    const restrictedEvent = createMockAuthEvent({
      userId: "user_restricted_01",
      sessionClaims: { fullName: "Guest User", permissions: ["meeting:read"] },
    });
    expect(() => requireAuthenticatedUser(restrictedEvent, "meeting:end")).toThrow(
      "You do not have permission to perform this action.",
    );
  });

  it("grants access and resolves display name when authenticated with valid permissions", () => {
    const authorizedEvent = createMockAuthEvent({
      userId: "user_host_01",
      sessionClaims: { fullName: "Ada Lovelace" },
    });
    const authenticatedUser = requireAuthenticatedUser(authorizedEvent, "meeting:create");
    expect(authenticatedUser.userId).toBe("user_host_01");
    expect(authenticatedUser.displayName).toBe("Ada Lovelace");
    expect(authenticatedUser.permissions).toContain("meeting:create");
  });

  it("validates Convex server secrets using constant-time comparison", () => {
    process.env.CONVEX_SERVER_SECRET = "super-secret-token-2026";
    expect(() => assertConvexServerSecret("super-secret-token-2026")).not.toThrow();
    expect(() => assertConvexServerSecret("wrong-secret-token-2026")).toThrow(
      "Unauthorized server request.",
    );
    expect(() => assertConvexServerSecret("short")).toThrow("Unauthorized server request.");

    process.env.CONVEX_SERVER_SECRET = "";
    expect(() => assertConvexServerSecret("")).toThrow("Unauthorized server request.");
  });
});
