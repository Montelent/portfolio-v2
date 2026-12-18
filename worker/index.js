/**
 * Cloudflare Worker entry point for the portfolio's Static Assets deployment.
 *
 * Only the Firebase Web SDK's public configuration is exposed to the browser.
 * Never add private keys, service-account credentials, or provider secrets here.
 */
const PUBLIC_FIREBASE_KEYS = [
  "VITE_FIREBASE_API_KEY",
  "VITE_FIREBASE_AUTH_DOMAIN",
  "VITE_FIREBASE_PROJECT_ID",
  "VITE_FIREBASE_STORAGE_BUCKET",
  "VITE_FIREBASE_MESSAGING_SENDER_ID",
  "VITE_FIREBASE_APP_ID",
  "VITE_FIREBASE_MEASUREMENT_ID",
];

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/__health") {
      return Response.json(
        { status: "ok", service: "portfolio-v2" },
        {
          headers: {
            "Cache-Control": "no-store",
            "X-Content-Type-Options": "nosniff",
          },
        },
      );
    }

    // Inject only an explicit allowlist of Firebase browser config values.
    // These values are identifiers intended for client-side Firebase SDK use,
    // not secrets. Other Worker variables/secrets are never serialized.
    if (url.pathname === "/runtime-config.js") {
      const config = Object.fromEntries(
        PUBLIC_FIREBASE_KEYS.map((key) => [key, typeof env[key] === "string" ? env[key] : ""]),
      );
      const serialized = JSON.stringify(config).replace(/</g, "\\u003c");

      return new Response(
        `window.__PORTFOLIO_CONFIG__ = Object.assign({}, ${serialized});`,
        {
          headers: {
            "Content-Type": "application/javascript; charset=utf-8",
            "Cache-Control": "no-store, max-age=0",
            "X-Content-Type-Options": "nosniff",
            "Referrer-Policy": "strict-origin-when-cross-origin",
          },
        },
      );
    }

    const response = await env.ASSETS.fetch(request);
    const headers = new Headers(response.headers);

    headers.set("X-Content-Type-Options", "nosniff");
    headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
    headers.set("X-Frame-Options", "SAMEORIGIN");
    headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    headers.set("Cross-Origin-Opener-Policy", "same-origin-allow-popups");

    if (url.pathname.startsWith("/assets/")) {
      headers.set("Cache-Control", "public, max-age=31536000, immutable");
    } else if (url.pathname.endsWith(".html") || url.pathname === "/") {
      headers.set("Cache-Control", "public, max-age=0, must-revalidate");
    }

    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  },
};
