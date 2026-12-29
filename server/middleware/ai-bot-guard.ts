import {
  createError,
  defineEventHandler,
  getHeader,
  getRequestURL,
  removeResponseHeader,
} from "h3";

const BLOCKED_AI_BOT_PATTERNS: readonly RegExp[] = [
  /GPTBot/i,
  /ChatGPT-User/i,
  /ClaudeBot/i,
  /CCBot/i,
  /Bytespider/i,
  /PerplexityBot/i,
  /Google-Extended/i,
];

const PROTECTED_PATH_PREFIXES = [
  "/api/",
  "/meeting",
  "/personal-room",
  "/recordings",
  "/upcoming",
  "/previous",
];

/** Returns true when a User-Agent matches a known automated AI crawler. */
export function isBlockedAiCrawler(userAgent: string): boolean {
  return BLOCKED_AI_BOT_PATTERNS.some((pattern) => pattern.test(userAgent));
}

/**
 * Nitro middleware that strips `X-Powered-By` and blocks known AI crawlers
 * from accessing `/api/*` and private VelaMeet workspace routes (`403`).
 */
export default defineEventHandler((event) => {
  removeResponseHeader(event, "x-powered-by");

  const requestPath = getRequestURL(event).pathname;
  const isProtectedPath = PROTECTED_PATH_PREFIXES.some(
    (prefix) => requestPath === prefix || requestPath.startsWith(prefix),
  );
  if (!isProtectedPath) return;

  const userAgent = getHeader(event, "user-agent") ?? "";
  if (isBlockedAiCrawler(userAgent)) {
    throw createError({
      statusCode: 403,
      statusMessage: "Forbidden",
      message: "Automated AI crawlers are not permitted on this endpoint.",
    });
  }
});
