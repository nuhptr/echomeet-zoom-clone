import type { H3Event } from "h3";
import { createError, getHeader, getRequestIP, setResponseHeader } from "h3";

/** Result returned by a rate limiter when evaluating an incoming request. */
export interface RateLimitDecision {
  allowed: boolean;
  retryAfterSeconds: number;
}

/** Port contract for sliding-window request rate limiting (DIP). */
export interface RateLimiterPort {
  /** Evaluates and records a request against a sliding window budget. */
  consume(
    bucketKey: string,
    maximumRequests: number,
    windowMilliseconds: number,
  ): RateLimitDecision;
}

/**
 * Bounded in-memory sliding-window rate limiter for single-instance Nitro
 * deployments and local development.
 */
export class InMemorySlidingWindowRateLimiter implements RateLimiterPort {
  private readonly timestampsByKey = new Map<string, number[]>();
  private readonly maximumTrackedKeys: number;

  constructor(maximumTrackedKeys = 5_000) {
    this.maximumTrackedKeys = maximumTrackedKeys;
  }

  /** Records a request timestamp and returns whether the caller is within quota. */
  consume(
    bucketKey: string,
    maximumRequests: number,
    windowMilliseconds: number,
  ): RateLimitDecision {
    const currentTimestamp = Date.now();
    const windowStart = currentTimestamp - windowMilliseconds;
    const existingTimestamps = this.timestampsByKey.get(bucketKey) ?? [];
    const activeTimestamps = existingTimestamps.filter(
      (recordedTimestamp) => recordedTimestamp > windowStart,
    );

    if (activeTimestamps.length >= maximumRequests) {
      const oldestTimestamp = activeTimestamps[0] ?? currentTimestamp;
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((oldestTimestamp + windowMilliseconds - currentTimestamp) / 1_000),
      );
      this.timestampsByKey.set(bucketKey, activeTimestamps);
      return { allowed: false, retryAfterSeconds };
    }

    if (
      !this.timestampsByKey.has(bucketKey) &&
      this.timestampsByKey.size >= this.maximumTrackedKeys
    ) {
      const oldestTrackedKey = this.timestampsByKey.keys().next().value;
      if (oldestTrackedKey !== undefined) {
        this.timestampsByKey.delete(oldestTrackedKey);
      }
    }

    activeTimestamps.push(currentTimestamp);
    this.timestampsByKey.set(bucketKey, activeTimestamps);
    return { allowed: true, retryAfterSeconds: 0 };
  }
}

const defaultRateLimiter: RateLimiterPort = new InMemorySlidingWindowRateLimiter();

function resolveTrustedClientKey(event: H3Event, actorKey?: string): string {
  if (actorKey && actorKey.trim().length > 0) return `user:${actorKey.trim()}`;
  const trustedProxyIp =
    getHeader(event, "cf-connecting-ip")?.trim() ||
    getHeader(event, "x-vercel-forwarded-for")?.split(",")[0]?.trim();
  return `ip:${trustedProxyIp || getRequestIP(event, { xForwardedFor: false }) || "unknown"}`;
}

/**
 * Enforces a sliding-window rate limit keyed by authenticated user ID (or trusted
 * proxy/socket IP), throwing `429` with `Retry-After` when exceeded.
 */
export function enforceRateLimit(
  event: H3Event,
  scopeKey: string,
  maximumRequests: number,
  windowMilliseconds: number,
  actorKey?: string,
  limiter: RateLimiterPort = defaultRateLimiter,
): void {
  const clientKey = resolveTrustedClientKey(event, actorKey);
  const decision = limiter.consume(`${scopeKey}:${clientKey}`, maximumRequests, windowMilliseconds);

  if (!decision.allowed) {
    setResponseHeader(event, "Retry-After", decision.retryAfterSeconds);
    throw createError({
      statusCode: 429,
      statusMessage: "Too Many Requests",
      message: "Too many requests. Please wait before retrying.",
    });
  }
}
