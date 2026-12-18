# Runtime configuration

The portfolio supports two configuration sources so deployments remain portable:

1. **Cloudflare Workers:** `worker/index.js` serves `/runtime-config.js` from an explicit allowlist of Firebase Web SDK settings and the Cloudinary public cloud name on the Worker runtime environment.
2. **Vercel, Cloudflare Pages, and other static hosts:** `public/runtime-config.js` initializes an empty runtime config object, and `src/config/firebase.ts` falls back to Vite's `import.meta.env.VITE_*` build-time values.

Runtime values take precedence when present. Existing Vercel build settings do not need to change.

## Cloudflare Workers

Keep the existing Worker variables named:

- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`
- `VITE_FIREBASE_MEASUREMENT_ID` (optional)
- `VITE_CLOUDINARY_CLOUD_NAME` (public Cloudinary cloud name used by browser uploads)

The Worker exposes only these allowlisted browser configuration values. Firebase Web SDK configuration and the Cloudinary cloud name are public identifiers, not authorization boundaries. Continue enforcing access with Firebase Authentication, Firestore Security Rules, Cloudinary upload preset restrictions, and any applicable App Check policies.

**Never add private keys, Firebase service-account credentials, Cloudinary API secrets, EmailJS private credentials, or other secrets to the public runtime config allowlist.** Worker secrets remain server-side unless deliberately serialized, which this implementation does not do.

The Cloudinary upload component reads the runtime cloud name first and falls back to `import.meta.env.VITE_CLOUDINARY_CLOUD_NAME` for build-time deployments. Configure it as a plaintext Text variable on Workers; do not configure the Cloudinary API secret in the browser.

## Vercel and other hosts

No Worker runtime endpoint is required. Keep setting the corresponding `VITE_*` values in the hosting provider's build environment before the build. The static fallback script leaves the runtime object empty, so Firebase uses the existing Vite build-time values.

## Local development

Use a local `.env.local` file with the same `VITE_*` names. Do not commit local environment files or private credentials.
