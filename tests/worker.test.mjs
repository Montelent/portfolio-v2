import test from "node:test";
import assert from "node:assert/strict";
import worker from "../worker/index.js";

const publicConfig = {
  VITE_FIREBASE_API_KEY: "public-firebase-key",
  VITE_FIREBASE_PROJECT_ID: "portfolio-project",
  VITE_CLOUDINARY_CLOUD_NAME: "portfolio-cloud",
  PRIVATE_API_TOKEN: "must-never-leak",
};

test("health endpoint returns an uncached service status", async () => {
  const response = await worker.fetch(new Request("https://example.test/__health"), {
    ...publicConfig,
    ASSETS: { fetch: async () => new Response("not found", { status: 404 }) },
  });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: "ok", service: "portfolio-v2" });
  assert.equal(response.headers.get("Cache-Control"), "no-store");
});

test("runtime config exposes only explicitly allowlisted public values", async () => {
  const response = await worker.fetch(new Request("https://example.test/runtime-config.js"), {
    ...publicConfig,
    ASSETS: { fetch: async () => new Response("not found", { status: 404 }) },
  });
  assert.equal(response.status, 200);
  assert.match(response.headers.get("Content-Type"), /javascript/);
  assert.equal(response.headers.get("Cache-Control"), "no-store, max-age=0");
  const body = await response.text();
  assert.match(body, /public-firebase-key/);
  assert.match(body, /portfolio-cloud/);
  assert.doesNotMatch(body, /must-never-leak|PRIVATE_API_TOKEN/);
});

test("static asset responses receive security and caching headers", async () => {
  const response = await worker.fetch(new Request("https://example.test/assets/app.js"), {
    ...publicConfig,
    ASSETS: { fetch: async () => new Response("asset", { status: 200 }) },
  });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("Cache-Control"), "public, max-age=31536000, immutable");
  assert.equal(response.headers.get("X-Content-Type-Options"), "nosniff");
  assert.equal(response.headers.get("X-Frame-Options"), "SAMEORIGIN");
});
