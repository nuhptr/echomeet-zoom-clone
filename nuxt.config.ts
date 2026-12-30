import path from "node:path";
import tailwindcss from "@tailwindcss/vite";

function resolveLiveKitOrigins(rawUrl: string): string {
  try {
    const httpOrigin = new URL(rawUrl.replace(/^ws:/i, "http:").replace(/^wss:/i, "https:")).origin;
    const wsOrigin = new URL(rawUrl.replace(/^http:/i, "ws:").replace(/^https:/i, "wss:")).origin;
    return `${httpOrigin} ${wsOrigin}`;
  } catch {
    return "";
  }
}

const livekitOrigins = resolveLiveKitOrigins(
  process.env.NUXT_PUBLIC_LIVEKIT_URL ?? "ws://localhost:7880",
);
const localDevConnectSources =
  process.env.NODE_ENV === "production"
    ? ""
    : "http://localhost:* http://127.0.0.1:* ws://localhost:* ws://127.0.0.1:*";

const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "form-action 'self'",
  "script-src 'self' 'unsafe-inline' blob: https://*.clerk.accounts.dev https://*.clerk.com https://*.protect.clerk.com https://challenges.cloudflare.com",
  "worker-src 'self' blob:",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' data: blob: https://img.clerk.com",
  `connect-src 'self' ${livekitOrigins} ${localDevConnectSources} wss://*.livekit.cloud https://*.livekit.cloud https://*.turn.livekit.cloud https://*.clerk.accounts.dev https://*.clerk.com https://*.protect.clerk.com:* https://*.clerk.services https://challenges.cloudflare.com`,
  "frame-src 'self' https://challenges.cloudflare.com https://*.clerk.accounts.dev https://*.clerk.com https://*.protect.clerk.com",
  "media-src 'self' blob:",
  "frame-ancestors 'none'",
].join("; ");

/**
 * Configures Nuxt 4 for VelaMeet with Clerk authentication, Tailwind CSS v4,
 * MVVM path aliases, LiveKit runtime config, and OWASP HTTP security headers.
 */
export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },
  app: {
    head: {
      title: "VelaMeet — Video Conferencing Workspace",
      link: [
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        { rel: "preconnect", href: "https://fonts.gstatic.com", crossorigin: "" },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,100..900&display=swap",
        },
      ],
    },
  },
  modules: ["@clerk/nuxt", "@pinia/nuxt"],
  css: ["@styles/globals.css"],
  vite: {
    plugins: [tailwindcss()],
  },
  alias: {
    "@models": path.resolve(__dirname, "./app/models"),
    "@data": path.resolve(__dirname, "./app/data"),
    "@stores": path.resolve(__dirname, "./app/stores"),
    "@viewmodels": path.resolve(__dirname, "./app/viewmodels"),
    "@views": path.resolve(__dirname, "./app/views"),
    "@styles": path.resolve(__dirname, "./app/styles"),
    "@utils": path.resolve(__dirname, "./app/utils"),
    "@server": path.resolve(__dirname, "./server"),
  },
  runtimeConfig: {
    livekitApiKey: process.env.NUXT_LIVEKIT_API_KEY ?? "",
    livekitApiSecret: process.env.NUXT_LIVEKIT_API_SECRET ?? "",
    convexUrl: process.env.NUXT_CONVEX_URL ?? process.env.CONVEX_URL ?? "",
    convexServerSecret:
      process.env.NUXT_CONVEX_SERVER_SECRET ?? process.env.CONVEX_SERVER_SECRET ?? "",
    public: {
      appUrl: process.env.NUXT_PUBLIC_APP_URL ?? "http://localhost:3000",
      livekitUrl: process.env.NUXT_PUBLIC_LIVEKIT_URL ?? "ws://localhost:7880",
    },
  },
  routeRules: {
    "/**": {
      headers: {
        "Content-Security-Policy": CONTENT_SECURITY_POLICY,
        "Strict-Transport-Security": "max-age=63072000; includeSubDomains; preload",
        "X-Frame-Options": "DENY",
        "X-Content-Type-Options": "nosniff",
        "Referrer-Policy": "strict-origin-when-cross-origin",
        "Permissions-Policy":
          "camera=(self), microphone=(self), display-capture=(self), geolocation=(), payment=(), usb=()",
      },
    },
  },
});
