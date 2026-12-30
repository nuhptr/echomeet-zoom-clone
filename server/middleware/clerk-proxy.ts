import { createError, defineEventHandler, getHeader, getRequestURL, proxyRequest } from "h3";
import { useRuntimeConfig } from "#imports";

const CLERK_FRONTEND_API_ORIGIN = "https://frontend-api.clerk.services";
const CLERK_PROXY_PREFIX = "/__clerk";

/**
 * Forwards Clerk Frontend API proxy requests (`/__clerk/**`) to Clerk's managed
 * Frontend API with the required authentication and forwarding headers for
 * provider-hosted production domains (e.g., `*.vercel.app`).
 */
export default defineEventHandler(async (event) => {
  const requestUrl = getRequestURL(event);
  if (
    requestUrl.pathname !== CLERK_PROXY_PREFIX &&
    !requestUrl.pathname.startsWith(`${CLERK_PROXY_PREFIX}/`)
  ) {
    return;
  }

  const runtimeConfig = useRuntimeConfig(event);
  const secretKey = runtimeConfig.clerk?.secretKey ?? "";
  if (!secretKey) {
    throw createError({
      statusCode: 503,
      statusMessage: "Authentication proxy is not configured.",
    });
  }

  const configuredProxyUrl = runtimeConfig.public.clerk?.proxyUrl;
  const proxyUrl =
    typeof configuredProxyUrl === "string" && configuredProxyUrl.startsWith("http")
      ? configuredProxyUrl
      : `${requestUrl.origin}${CLERK_PROXY_PREFIX}`;

  const upstreamPath = requestUrl.pathname.slice(CLERK_PROXY_PREFIX.length) || "/";
  const targetUrl = `${CLERK_FRONTEND_API_ORIGIN}${upstreamPath}${requestUrl.search}`;
  const forwardedFor =
    getHeader(event, "x-forwarded-for") ??
    getHeader(event, "x-real-ip") ??
    event.node.req.socket?.remoteAddress ??
    "";

  return proxyRequest(event, targetUrl, {
    headers: {
      "Clerk-Proxy-Url": proxyUrl,
      "Clerk-Secret-Key": secretKey,
      "X-Forwarded-For": forwardedFor,
    },
    fetchOptions: {
      redirect: "manual",
    },
  });
});
